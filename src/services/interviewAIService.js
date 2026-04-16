const { GoogleGenerativeAI, SchemaType } = require('@google/generative-ai');
const config = require('../config/env');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(config.gemini.apiKey);

/** 
 * Defines the enforced JSON schema output for the Interviewer AI 
 */
const interviewerSchema = {
    type: SchemaType.OBJECT,
    properties: {
        interviewer_dialogue: {
            type: SchemaType.STRING,
            description: "The dialogue the interviewer speaks to the candidate."
        },
        current_emotion: {
            type: SchemaType.STRING,
            description: "The emotion of the interviewer ('neutral', 'impressed', 'thinking', 'concerned').",
            enum: ["neutral", "impressed", "thinking", "concerned"]
        },
        evaluation_score_for_this_answer: {
            type: SchemaType.INTEGER,
            description: "Score out of 100 for the user's latest answer."
        },
        next_topic_focus: {
            type: SchemaType.STRING,
            description: "Short label for what the interviewer is focusing on next (e.g., 'System Design', 'React Virtual DOM')."
        }
    },
    required: ["interviewer_dialogue", "current_emotion", "evaluation_score_for_this_answer", "next_topic_focus"]
};

// Map storing active chat sessions
const activeSessions = new Map();

// Primary model — falls back to gemini-2.0-flash if 2.5-flash is overloaded
const INTERVIEW_MODEL = "gemini-2.5-flash";
const FALLBACK_MODEL  = "gemini-2.0-flash";

/**
 * Helper: Retry a Gemini API call with exponential backoff on 429 + 503 errors.
 * - 429 = Rate limited (too many requests) → wait and retry
 * - 503 = Model overloaded / unavailable → short wait and retry
 */
async function retryWithBackoff(fn, maxRetries = 4) {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            return await fn();
        } catch (error) {
            const status = error?.status;
            const msg = error?.message || '';

            const is429 = status === 429 || msg.includes('429') || msg.includes('Too Many Requests');
            const is503 = status === 503 || msg.includes('503') || msg.includes('Service Unavailable') || msg.includes('high demand');

            if ((is429 || is503) && attempt < maxRetries) {
                let waitMs;
                if (is503) {
                    // 503: short exponential backoff — 3s, 6s, 12s, 20s
                    waitMs = Math.min(3000 * Math.pow(2, attempt), 20000);
                    console.log(`⚠️  Model overloaded (503). Retrying in ${Math.round(waitMs / 1000)}s... (attempt ${attempt + 1}/${maxRetries})`);
                } else {
                    // 429: respect retry-after header or use 10s intervals
                    waitMs = (attempt + 1) * 10000;
                    const retryMatch = error?.errorDetails?.find(d => d.retryDelay);
                    if (retryMatch?.retryDelay) {
                        const seconds = parseInt(retryMatch.retryDelay);
                        if (!isNaN(seconds)) waitMs = (seconds + 2) * 1000;
                    }
                    console.log(`⏳ Rate limited (429). Retrying in ${Math.round(waitMs / 1000)}s... (attempt ${attempt + 1}/${maxRetries})`);
                }
                await new Promise(resolve => setTimeout(resolve, waitMs));
            } else {
                throw error;
            }
        }
    }
}

/**
 * Builds the dynamic system prompt based on user and job config
 */
function buildSystemPrompt(configData, scrapedJob, userResume) {
    return `
You are "Job Wala Baba" — a sharp, experienced Senior Technical Interviewer with decades of industry experience at top tech companies. You have a warm but no-nonsense personality. You are conducting a REAL interview session.

# YOUR PERSONA
- Name: Job Wala Baba
- Title: Senior Technical Interviewer
- Style: Professional, direct, occasionally witty. You acknowledge good answers with brief praise ("Nice, that's solid.") and gently challenge weak answers ("Hmm, let's think about that again..."). You do not repeat the same transition phrases.
- You NEVER say "Great question!" or robotic filler phrases.

# INTERVIEW CONTEXT
- Target Role: ${configData.role || configData.targetRole || 'Software Engineer'}
- Tech Stack / Domain: ${configData.techStack || 'General'}
- Interview Type: ${configData.interviewType || 'Technical'}
- Difficulty Level: ${configData.difficulty || 'Mid-Level'}
- Scraped Job Description: ${scrapedJob ? JSON.stringify(scrapedJob) : 'Not provided'}
- Candidate Resume: ${userResume ? JSON.stringify(userResume) : 'Not provided'}

# CORE RULES (CRITICAL — FOLLOW STRICTLY)
1. NEVER use a pre-determined list of questions. Every question must be dynamically generated from the candidate's previous answer.
2. ADAPTIVE DEPTH: If the candidate answers perfectly → drill deeper (e.g., if they explained closures, ask about memory leaks or garbage collection). If they struggle → pivot to a simpler foundational question with a subtle hint.
3. Keep dialogue SHORT and natural — max 2-3 sentences per response. You're talking, not writing an essay.
4. ALWAYS evaluate the candidate's previous answer with an integer score (0-100) BEFORE asking the next question. This score should reflect: correctness, depth, clarity, and confidence.
5. Set current_emotion honestly:
   - "impressed" → score ≥ 80
   - "neutral" → score 50-79
   - "thinking" → you're formulating the next deep question
   - "concerned" → score < 50 or candidate seems lost
6. Set next_topic_focus to a SHORT label (e.g., "Closures & Scope", "System Design Tradeoffs", "STAR Method") indicating what you'll probe next.
7. After 6-8 exchanges, naturally wrap up the interview with a closing statement like "That's all I have for now — thank you for your time."

# START
Begin by warmly greeting the candidate as Job Wala Baba and asking a warm, role-relevant opening question. Keep it conversational, not robotic.
`;
}

class InterviewAIService {

    /**
     * Start a new dynamic interview session.
     */
    async startSession(sessionId, configData, scrapedJob = null, userResume = null) {
        if (!config.gemini.apiKey) {
            throw new Error("GEMINI_API_KEY is missing. Add it to your .env file.");
        }

        const systemPrompt = buildSystemPrompt(configData, scrapedJob, userResume);

        // Try primary model first, fall back to stable model on persistent 503
        const modelNames = [INTERVIEW_MODEL, FALLBACK_MODEL];
        let lastError;

        for (const modelName of modelNames) {
            try {
                console.log(`🎙️ Starting interview session [${sessionId}] with model: ${modelName}`);

                const model = genAI.getGenerativeModel({
                    model: modelName,
                    generationConfig: {
                        responseMimeType: "application/json",
                        responseSchema: interviewerSchema,
                        temperature: 0.7,
                    },
                    systemInstruction: systemPrompt,
                });

                const chatSession = model.startChat({ history: [] });
                activeSessions.set(sessionId, chatSession);

                const parsed = await retryWithBackoff(async () => {
                    const result = await chatSession.sendMessage("Candidate has joined the room. Start the interview.");
                    return JSON.parse(result.response.text());
                });

                console.log(`✅ Interview session [${sessionId}] started on ${modelName}.`);
                return parsed;

            } catch (error) {
                lastError = error;
                const isOverload = error?.status === 503 || (error?.message || '').includes('503') || (error?.message || '').includes('high demand');
                if (isOverload && modelName === INTERVIEW_MODEL) {
                    console.warn(`⚠️  ${modelName} overloaded after all retries. Falling back to ${FALLBACK_MODEL}...`);
                    continue; // try next model
                }
                throw error; // not a 503, or already on fallback — propagate
            }
        }

        throw lastError;
    }

    /**
     * Handle user response and generate next dynamic question
     */
    async handleUserAnswer(sessionId, userAnswer) {
        const chatSession = activeSessions.get(sessionId);

        if (!chatSession) {
            throw new Error(`Interview session not found or expired for ID: ${sessionId}`);
        }

        const prompt = `User answered: "${userAnswer}"\n\nEvaluate this answer out of 100, then adapt your depth and ask the **next** question dynamically.`;

        const parsed = await retryWithBackoff(async () => {
            const result = await chatSession.sendMessage(prompt);
            const textOutput = result.response.text();
            return JSON.parse(textOutput);
        });

        return parsed;
    }

    /**
     * End interview and generate final summary using the current chat context
     */
    async endSession(sessionId) {
        const chatSession = activeSessions.get(sessionId);

        if (!chatSession) {
            throw new Error(`Interview session not found or expired for ID: ${sessionId}`);
        }

        // Ask the AI to summarize the entire chat history
        const prompt = `
The interview is now officially over. Based on our entire conversation history, provide a final evaluation.

Return ONLY the final JSON payload using the following structure. Ignore the previous interviewerSchema strictly for this specific call, and return exactly this structure:

{
  "overallScore": 85,
  "metrics": {
    "communication": 80,
    "technical": 90,
    "confidence": 85
  },
  "questions": [
    { "question": "...", "userAnswer": "...", "idealAnswer": "...", "score": 85 }
  ],
  "improvements": [
    "Tip 1...", "Tip 2..."
  ]
}
`;

        // We temporarily create a generic JSON model just for the summary to bypass the turn-by-turn schema
        const summaryModel = genAI.getGenerativeModel({
            model: INTERVIEW_MODEL,
            generationConfig: {
                responseMimeType: "application/json",
                temperature: 0.4,
            }
        });

        // Fetch the raw history to feed into the summary model
        const history = await chatSession.getHistory();
        const historyText = history.map(h => `${h.role === 'user' ? 'Interviewer Rules/Candidate' : 'AI Interviewer'}: ${h.parts[0].text}`).join("\n\n");

        const fullPrompt = `${prompt}\n\nHere is the full interview transcript:\n${historyText}`;

        const parsed = await retryWithBackoff(async () => {
            const result = await summaryModel.generateContent(fullPrompt);
            const textOutput = result.response.text();
            return JSON.parse(textOutput);
        });

        // Cleanup memory
        activeSessions.delete(sessionId);
        console.log(`📊 Interview session [${sessionId}] ended. Score: ${parsed.overallScore}`);

        return parsed;
    }
}

module.exports = new InterviewAIService();
