const config = require('../../config/env');

/**
 * Uses Ollama AI to analyze a resume text and provide an ATS score with actionable hints.
 * 
 * @param {string} resumeText - The parsed text of the resume.
 * @returns {Promise<Object>} { score: number, hints: string[], message: string }
 */
async function analyzeResume(resumeText) {
    try {
        if (!resumeText || resumeText.trim() === '') {
            return {
                score: 0,
                hints: ["The resume appears to be empty or the text could not be extracted."],
                message: "Resume text is missing."
            };
        }

        // 1. Limit text size to prevent blowing up the context window
        const truncatedText = resumeText.substring(0, 4000); // Allow more text for deeper analysis

        // 2. Construct the prompt for Ollama
        const prompt = `
            You are an expert technical recruiter and an Applicant Tracking System (ATS) software evaluator.
            
            I will provide you with the extracted text from a candidate's resume.
            Your task is to analyze this resume text globally for standard Software Engineering or Tech roles.
            
            Based on the provided text, you must return a JSON object with EXACTLY two fields:
            1. "score": An integer between 0 and 100 representing the overall ATS score (based on structure, keywords, action verbs, and quantifyable metrics).
            2. "hints": An array of strings containing 3-5 specific, actionable suggestions to improve this resume for ATS systems.
            
            You must reply ONLY with the JSON object. Do not wrap the JSON in Markdown formatting blocks (e.g., \`\`\`json ... \`\`\`). Do not include any conversational text.
            
            RESUME TEXT:
            """
            ${truncatedText}
            """
        `;

        // 3. Call Ollama Cloud API
        let response;
        try {
            response = await fetch(`${config.ollama.baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${config.ollama.apiKey}`
                },
                body: JSON.stringify({
                    model: config.ollama.model,
                    messages: [{ role: 'user', content: prompt }],
                    temperature: 0.2 // Low temperature for deterministic output
                })
            });
        } catch (fetchErr) {
            console.warn(`Ollama API Unreachable (${fetchErr.message}). Using Fallback ATS Analysis.`);
            // Fallback heuristics if API is offline
            const textToLower = resumeText.toLowerCase();
            let mockScore = 65;
            let mockHints = [];

            if (textToLower.length > 1000) mockScore += 10;
            if (textToLower.includes('react') || textToLower.includes('node') || textToLower.includes('sql')) mockScore += 10;

            if (!textToLower.includes('led') && !textToLower.includes('managed')) mockHints.push('Consider adding action verbs like "Led", "Managed", or "Developed" to start your bullet points.');
            if (!textToLower.match(/\d+/)) mockHints.push('Include more quantifiable metrics (numbers, percentages) to demonstrate your impact.');
            mockHints.push('Ensure standard headings like "Experience" and "Education" are clearly defined.');

            return {
                score: Math.min(mockScore, 95),
                hints: mockHints,
                message: "Generated via local heuristic fallback."
            };
        }

        if (!response.ok) {
            throw new Error(`Ollama Cloud API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        let llmResponse = data.choices[0].message.content.trim();

        // Sometimes LLMs still wrap in markdown despite instructions. Clean it up.
        if (llmResponse.startsWith('```json')) {
            llmResponse = llmResponse.replace(/^```json\s*/, '');
            llmResponse = llmResponse.replace(/\s*```$/, '');
        } else if (llmResponse.startsWith('```')) {
            llmResponse = llmResponse.replace(/^```\s*/, '');
            llmResponse = llmResponse.replace(/\s*```$/, '');
        }

        console.log(`🧠 AI ATS Analysis Result:\n${llmResponse}`);

        let parsedResponse;
        try {
            parsedResponse = JSON.parse(llmResponse);
        } catch (jsonError) {
            console.warn(`Failed to parse AI output as JSON: "${llmResponse}"`);
            return {
                score: 50,
                hints: ["AI response could not be parsed.", "Ensure your resume has standard headings like 'Experience' and 'Education'."],
                message: "Failed to parse AI output."
            };
        }

        return {
            score: typeof parsedResponse.score === 'number' ? parsedResponse.score : 50,
            hints: Array.isArray(parsedResponse.hints) ? parsedResponse.hints.slice(0, 5) : ["Add more quantifiable achievements."],
            message: "Analysis successful"
        };


    } catch (error) {
        console.error('Error in ATS analyzer service:', error);
        return {
            score: null,
            hints: ["Service is currently unavailable. Please try again later."],
            message: `Service Error: ${error.message}`
        };
    }
}

module.exports = {
    analyzeResume
};
