const { generateJSON } = require('../../services/llm');

/**
 * Uses the unified LLM service to analyze a resume text and provide an ATS score with actionable hints.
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

        const truncatedText = resumeText.substring(0, 4000);

        const prompt = `
            You are an expert technical recruiter and an Applicant Tracking System (ATS) software evaluator.
            
            I will provide you with the extracted text from a candidate's resume.
            Your task is to analyze this resume text globally for standard Software Engineering or Tech roles.
            
            Based on the provided text, you must return a JSON object with EXACTLY two fields:
            1. "score": An integer between 0 and 100 representing the overall ATS score (based on structure, keywords, action verbs, and quantifiable metrics).
            2. "hints": An array of strings containing 3-5 specific, actionable suggestions to improve this resume for ATS systems.
            
            You must reply ONLY with the JSON object.
            
            RESUME TEXT:
            """
            ${truncatedText}
            """
        `;

        let parsedResponse;
        try {
            parsedResponse = await generateJSON(prompt, null, { temperature: 0.2 });
        } catch (llmErr) {
            console.warn(`LLM ATS Analysis unavailable (${llmErr.message}). Using Fallback ATS Analysis.`);
            const textToLower = resumeText.toLowerCase();
            let mockScore = 65;
            const mockHints = [];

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
