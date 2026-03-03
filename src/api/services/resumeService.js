const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs/promises');
const config = require('../../config/env');

// This function acts as a placeholder or wrapper for the AI call.
// In a real scenario, you would call OpenAI, Anthropic, or Gemini APIs here.
async function generateTailoredATSContent(profile, jobDescription, jobTitle) {
    const prompt = `System: You are an expert ATS-friendly resume writer. 
User: I am applying for the role of ${jobTitle || 'Professional'}. 
Here is the job description: ${jobDescription}. 
Here are my details and base experience: ${JSON.stringify(profile)}.
Generate a clean HTML resume (body content only, without <html> or <head> tags) tailored specifically for this job.
Highlight matching skills, use bullet points for experience, and keep it under one page. Return ONLY valid HTML. Do not use markdown backticks around the HTML.`;

    try {
        console.log('🤖 Requesting tailored resume from Ollama Cloud...');
        const response = await fetch(`${config.ollama.baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${config.ollama.apiKey}`
            },
            body: JSON.stringify({
                model: config.ollama.model,
                messages: [{ role: 'user', content: prompt }]
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Ollama API error: ${response.status} ${errorText}`);
        }

        const data = await response.json();
        let htmlContent = data.choices[0].message.content.trim();

        // Clean up markdown block if present
        if (htmlContent.startsWith('\`\`\`html')) {
            htmlContent = htmlContent.replace(/^\`\`\`html/i, '').replace(/\`\`\`$/, '');
        } else if (htmlContent.startsWith('\`\`\`')) {
            htmlContent = htmlContent.replace(/^\`\`\`/, '').replace(/\`\`\`$/, '');
        }

        return htmlContent;
    } catch (error) {
        console.error('❌ AI generation failed, falling back to basic template:', error.message);

        // Fallback to basic template code
        const name = profile.name || 'Your Name';
        const email = profile.email || 'email@example.com';
        const phone = profile.phone || '+1 234 567 8900';
        const location = profile.location || 'City, Country';
        const title = profile.title || jobTitle || 'Professional';
        const skills = profile.skills || 'Add your skills';
        const experience = profile.experience || 'Add your work experience';
        const education = profile.education || 'Add your education';

        const experienceHtml = experience.split('\n').filter(line => line.trim()).map(line => `<li>${line}</li>`).join('');
        const educationHtml = education.split('\n').filter(line => line.trim()).map(line => `<p>${line}</p>`).join('');

        return `
            <div class="header">
                <h1>${name}</h1>
                <p>${email} &nbsp;|&nbsp; ${phone} &nbsp;|&nbsp; ${location}</p>
            </div>
            <div class="summary">
                <h2>Professional Summary</h2>
                <p>Targeting the <strong>${jobTitle || 'selected position'}</strong>. Highly motivated professional with strong background in relevant technologies.</p>
            </div>
            <div class="section">
                <h2>Skills</h2>
                <p>${skills}</p>
            </div>
            <div class="section">
                <h2>Experience</h2>
                <ul>
                    ${experienceHtml || '<li>Add your detailed work history here to beat ATS.</li>'}
                </ul>
            </div>
            <div class="section">
                <h2>Education</h2>
                ${educationHtml || '<p>Add your degrees and certifications here.</p>'}
            </div>
        `;
    }
}

/**
 * Generates an ATS-friendly PDF resume tailored to a specific job.
 * @param {Object} profile - UserProfile instance or object
 * @param {Object} job - Job instance or object
 * @returns {Promise<string>} - Absolute path to the generated PDF
 */
async function generateResumeForJob(profile, job) {
    try {
        const tailoredHtmlContent = await generateTailoredATSContent(profile, job.description, job.title);

        const htmlTemplate = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <style>
                    body {
                        font-family: 'Helvetica', 'Arial', sans-serif;
                        line-height: 1.5;
                        color: #333;
                        max-width: 800px;
                        margin: 0 auto;
                        padding: 40px;
                    }
                    h1 {
                        font-size: 24px;
                        margin-bottom: 5px;
                        text-align: center;
                    }
                    .header p {
                        text-align: center;
                        font-size: 14px;
                        color: #666;
                        margin-top: 0;
                    }
                    h2 {
                        font-size: 18px;
                        border-bottom: 1px solid #ccc;
                        padding-bottom: 5px;
                        margin-top: 20px;
                        text-transform: uppercase;
                    }
                    ul {
                        padding-left: 20px;
                    }
                    li {
                        margin-bottom: 8px;
                    }
                </style>
            </head>
            <body>
                ${tailoredHtmlContent}
            </body>
            </html>
        `;

        // Ensure the resumes output directory exists
        const resumesDir = path.join(process.cwd(), 'data', 'resumes');
        await fs.mkdir(resumesDir, { recursive: true });

        // Naming convention: {jobId}_{jobPlatform}_resume.pdf
        const fileName = `resume_job_${job.id}_${Date.now()}.pdf`;
        const filePath = path.join(resumesDir, fileName);

        // Render HTML to PDF using Playwright
        const browser = await chromium.launch({ headless: true });
        const context = await browser.newContext();
        const page = await context.newPage();

        await page.setContent(htmlTemplate, { waitUntil: 'networkidle' });

        await page.pdf({
            path: filePath,
            format: 'A4',
            printBackground: true,
            margin: {
                top: '0.5in',
                bottom: '0.5in',
                left: '0.5in',
                right: '0.5in'
            }
        });

        await browser.close();

        console.log(`✅ Tailored resume generated: ${filePath}`);
        return filePath;

    } catch (error) {
        console.error('❌ Error generating resume:', error);
        throw error;
    }
}

module.exports = {
    generateResumeForJob
};
