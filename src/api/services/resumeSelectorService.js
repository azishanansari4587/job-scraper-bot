const { Resume } = require('../../models');
const { generateText } = require('../../services/llm');

/**
 * Uses the unified LLM service to select the best static resume for a given job description,
 * scoped to the given userId when provided.
 * 
 * @param {string} jobDescription - The scraped description of the job.
 * @param {string|null} userId - Optional Clerk userId to scope resumes to the owner.
 * @returns {Promise<Object>} { selectedResumeId: number | null, reason: string }
 */
async function selectBestResume(jobDescription, userId = null) {
    try {
        const where = userId ? { userId } : {};
        const resumes = await Resume.findAll({
            where,
            attributes: ['id', 'originalName', 'parsedText']
        });

        if (resumes.length === 0) {
            return { selectedResumeId: null, reason: 'No static resumes available.' };
        }

        let resumeListText = '';
        resumes.forEach((resume) => {
            resumeListText += `\n--- RESUME ID: ${resume.id} (${resume.originalName}) ---\n`;
            resumeListText += resume.parsedText ? resume.parsedText.substring(0, 1500) + '...' : 'No text extracted.';
        });

        const prompt = `
            You are an expert technical recruiter and ATS software evaluator.
            
            I will provide you with a target Job Description and a list of available PDF Resumes with their extracted text.
            Your task is to analyze the Job Description and determine WHICH of the provided resumes is the BEST fit based on matching skills, keywords, and experience.
            
            If none of the resumes are a good fit (e.g. the job is a senior marketing role, but the resumes are for junior software engineers), you must reply with "NONE".
            
            You must reply ONLY with the integer numerical ID of the selected resume, or the word "NONE". Do not provide any conversational text, justification, or formatting.
            
            JOB DESCRIPTION:
            """
            ${jobDescription || 'Not provided'}
            """
            
            AVAILABLE RESUMES:
            """
            ${resumeListText}
            """
            
            SELECTED RESUME ID OR "NONE":
        `;

        const llmResponse = (await generateText(prompt, { temperature: 0.1 })).trim().toUpperCase();
        console.log(`🧠 AI Evaluation Result: ${llmResponse}`);

        if (llmResponse === 'NONE') {
            return { selectedResumeId: null, reason: 'AI determined no existing resumes were a strong fit. Falling back to dynamic generation.' };
        }

        const selectedId = parseInt(llmResponse, 10);

        if (isNaN(selectedId)) {
            console.warn(`Unexpected AI formatted output: "${llmResponse}" - Falling back to dynamic generation.`);
            return { selectedResumeId: null, reason: 'AI output was not a valid numerical ID.' };
        }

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
