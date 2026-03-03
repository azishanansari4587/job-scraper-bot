const { Resume } = require('../../models');
const config = require('../../config/env');

/**
 * Uses Ollama AI to select the best static resume for a given job description,
 * or recommends dynamic generation if none are a good fit.
 * 
 * @param {string} jobDescription - The scraped description of the job.
 * @returns {Promise<Object>} { selectedResumeId: number | null, reason: string }
 */
async function selectBestResume(jobDescription) {
    try {
        // 1. Fetch all static resumes from the database
        const resumes = await Resume.findAll({
            attributes: ['id', 'originalName', 'parsedText']
        });

        if (resumes.length === 0) {
            return { selectedResumeId: null, reason: 'No static resumes available.' };
        }

        // 2. Format the resumes for the AI prompt
        let resumeListText = '';
        resumes.forEach((resume, index) => {
            resumeListText += `\n--- RESUME ID: ${resume.id} (${resume.originalName}) ---\n`;
            // Limit text size per resume to avoid blowing up the context window
            resumeListText += resume.parsedText ? resume.parsedText.substring(0, 1500) + '...' : 'No text extracted.';
        });

        // 3. Construct the prompt for Ollama
        const prompt = `
            You are an expert technical recruiter and ATS software evaluator.
            
            I will provide you with a target Job Description and a list of available PDF Resumes with their extracted text.
            Your task is to analyze the Job Description and determine WHICH of the provided resumes is the BEST fit based on matching skills, keywords, and experience.
            
            If none of the resumes are a good fit (e.g. the job is a senior marketing role, but the resumes are for junior software engineers), you must reply with "NONE".
            
            You must reply ONLY with the integer numerical ID of the selected resume, or the word "NONE". Do not provide any conversational text, justification, or formatting.
            
            JOB DESCRIPTION:
            """
            ${jobDescription}
            """
            
            AVAILABLE RESUMES:
            """
            ${resumeListText}
            """
            
            SELECTED RESUME ID OR "NONE":
        `;

        // 4. Call Ollama Cloud API
        const response = await fetch(`${config.ollama.baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${config.ollama.apiKey}`
            },
            body: JSON.stringify({
                model: config.ollama.model,
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.1 // Low temperature for deterministic output
            })
        });

        if (!response.ok) {
            throw new Error(`Ollama Cloud API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        const llmResponse = data.choices[0].message.content.trim().toUpperCase();

        console.log(`🧠 AI Evaluation Result: ${llmResponse}`);

        if (llmResponse === 'NONE') {
            return { selectedResumeId: null, reason: 'AI determined no existing resumes were a strong fit. Falling back to dynamic generation.' };
        }

        const selectedId = parseInt(llmResponse, 10);

        if (isNaN(selectedId)) {
            console.warn(`Unexpected AI formatted output: "${llmResponse}" - Falling back to dynamic generation.`);
            return { selectedResumeId: null, reason: 'AI output was not a valid numerical ID.' };
        }

        // Verify the ID actually exists
        const matchedResume = resumes.find(r => r.id === selectedId);
        if (!matchedResume) {
            console.warn(`AI selected non-existent ID: ${selectedId}. Falling back.`);
            return { selectedResumeId: null, reason: 'AI hallucinated a non-existent ID.' };
        }

        return { selectedResumeId: selectedId, reason: `AI successfully matched with ${matchedResume.originalName}` };

    } catch (error) {
        console.error('Error in resume selector service:', error);
        return { selectedResumeId: null, reason: `Service Error: ${error.message} - Failsafe triggered.` };
    }
}

module.exports = {
    selectBestResume
};
