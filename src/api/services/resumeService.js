const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs/promises');
const { generateJSON } = require('../../services/llm');
const { selectBestResume } = require('./resumeSelectorService');
const { Resume } = require('../../models');
const { renderAtsHtml } = require('../../services/atsTemplate');
const { buildSourceText, verifyResumeGrounding } = require('../../services/resumeGrounding');
const { evaluateProfileCompleteness } = require('../../services/profileCompleteness');

function sanitizeFilePart(str, fallback = 'item') {
    const cleaned = String(str || fallback)
        .replace(/[^a-zA-Z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 40);
    return cleaned || fallback;
}

function buildGeneratedPdfPath(userId, job, profile) {
    const safeUser = sanitizeFilePart(userId || 'user', 'user');
    const safeJobId = sanitizeFilePart(job?.id || Date.now(), 'job');
    const nameParts = String(profile?.name || 'Candidate Name').trim().split(/\s+/);
    const first = sanitizeFilePart(nameParts[0], 'Candidate');
    const last = sanitizeFilePart(nameParts.slice(1).join('_') || 'Resume', 'Resume');
    const role = sanitizeFilePart(job?.title || 'Role', 'Role');
    const company = sanitizeFilePart(job?.company || 'Company', 'Company');
    const dir = path.join(process.cwd(), 'data', 'generated', safeUser, safeJobId);
    const fileName = `${first}_${last}_${role}_${company}.pdf`;
    return { dir, filePath: path.join(dir, fileName) };
}

function getRoleOrderingHint(job) {
    if (job?.subCategory === 'IT_SUPPORT') {
        return 'ROLE FOCUS (IT Support): Lead the Skills and Summary with troubleshooting, hardware, networking, OS, and ticketing skills ONLY if those skills exist in the CANDIDATE SOURCE.';
    }
    if (job?.subCategory === 'WEB') {
        return 'ROLE FOCUS (Web / Software): Lead with relevant Projects and web tech stack from the CANDIDATE SOURCE.';
    }
    return 'ROLE FOCUS: Emphasize the most relevant projects, skills, and freelance/internship outcomes from the CANDIDATE SOURCE.';
}

function buildTailoringPrompt(profile, baseResumeText, job, retryViolations = null) {
    const violationBlock = retryViolations?.length
        ? `\nCRITICAL FIX REQUIRED — Your previous draft failed truthfulness verification due to these ungrounded items:\n- ${retryViolations.join('\n- ')}\nRemove every single ungrounded company, skill, number, date, certification, or credential and use ONLY items explicitly present in the CANDIDATE SOURCE below.\n`
        : '';

    return `You are an honest, ATS-focused fresher resume writer for UAE jobs (0-2 years experience).
${violationBlock}
HARD TRUTHFULNESS RULES:
1. You may reorder, reword, emphasize, and omit facts from the CANDIDATE SOURCE below.
2. You MUST NOT invent, infer, or add ANY company, employer, job title, date/year, degree, certification, tool/skill, project, or numeric metric/percentage that does NOT literally appear in the CANDIDATE SOURCE.
3. ${getRoleOrderingHint(job)}
4. Keep the resume concise so it fits cleanly on ONE page: Summary, Education, Skills, Projects, Experience/Freelance, Certifications.
5. For keyword coverage: list job keywords that match the candidate's real background in "coveredKeywords", and list job requirements the candidate truly lacks in "missingKeywords".
6. Write a concise 120-160 word plain-text cover letter tailored to this exact role, mentioning ONE relevant project from the CANDIDATE SOURCE, with zero claims beyond the profile.

TARGET JOB:
Title: ${job?.title || 'Professional'}
Company: ${job?.company || 'Hiring Company'}
Location: ${job?.location || 'UAE'}
Role Group: ${job?.category || 'UNKNOWN'} / ${job?.subCategory || 'OTHER'}
Description:
"""
${(job?.description || 'Not provided').slice(0, 4000)}
"""

CANDIDATE PROFILE:
${JSON.stringify({
        name: profile?.name,
        email: profile?.email,
        phone: profile?.phone,
        location: profile?.location,
        title: profile?.title,
        skills: profile?.skills,
        projects: profile?.projects,
        experience: profile?.experience,
        education: profile?.education,
        certifications: profile?.certifications,
        languages: profile?.languages,
        visaStatus: profile?.visaStatus,
        noticePeriod: profile?.noticePeriod,
    })}

UPLOADED BASE RESUME TEXT:
"""
${(baseResumeText || '').slice(0, 4500)}
"""

Return STRICT JSON matching this structure:
{
  "resume": {
    "summary": "2 concise sentences for a UAE fresher using only real source facts",
    "skills": ["skill1", "skill2"],
    "projects": [
      { "name": "exact project name from source", "tech": "stack from source", "bullets": ["grounded bullet"] }
    ],
    "experience": [
      { "title": "exact internship/work title from source", "company": "exact company from source", "location": "", "dates": "exact dates from source", "bullets": ["grounded bullet"] }
    ],
    "education": [
      { "degree": "exact degree from source", "institution": "exact institution from source", "dates": "exact dates from source" }
    ],
    "certifications": ["exact certification from source if any"],
    "languages": "exact languages from source if any"
  },
  "coverLetter": "120-160 word plain-text cover letter mentioning one real project",
  "emailSubject": "Application for <Role> - <Candidate Name>",
  "coveredKeywords": ["..."],
  "missingKeywords": ["..."]
}`;
}

/**
 * Generate a grounded, tailored fresher ATS resume (JSON -> fixed HTML -> PDF) plus cover letter & keyword coverage.
 * Enforces Profile Completeness Gate before calling the LLM.
 */
async function prepareTailoredDocuments(profile, job, options = {}) {
    const userId = options.userId || job?.userId || profile?.userId || 'user';

    let baseResumes = options.baseResumes;
    let selectedBaseResume = null;
    if (!Array.isArray(baseResumes)) {
        baseResumes = [];
        if (typeof Resume?.findAll === 'function') {
            try {
                const selection = await selectBestResume(job?.description || '', userId);
                if (selection?.selectedResumeId) {
                    selectedBaseResume = await Resume.findByPk(selection.selectedResumeId);
                    if (selectedBaseResume) baseResumes = [selectedBaseResume];
                } else {
                    baseResumes = await Resume.findAll({ where: { userId }, attributes: ['id', 'originalName', 'parsedText'], limit: 2 });
                }
            } catch {
                // Proceed with profile text if Resume DB query is unavailable
            }
        }
    }

    // Profile completeness gate — blocks CV generation until education, skills, and >=1 project or work entry exist
    const completeness = evaluateProfileCompleteness(profile, baseResumes);
    if (!completeness.completeForCv) {
        throw new Error(
            `Profile incomplete for CV generation. Missing required fields: ${completeness.missingRequired.join(', ')}. Please complete your Profile first.`
        );
    }

    const baseResumeText = baseResumes.map((r) => r?.parsedText || '').filter(Boolean).join('\n\n');
    const sourceText = buildSourceText(profile, baseResumes);

    const llmOptions = { temperature: 0.15, ...options };
    let generated = await generateJSON(buildTailoringPrompt(profile, baseResumeText, job), null, llmOptions);
    let grounding = verifyResumeGrounding(generated?.resume || {}, sourceText);

    if (!grounding.grounded) {
        console.warn('⚠️ Resume grounding violations detected, regenerating once:', grounding.violations);
        generated = await generateJSON(
            buildTailoringPrompt(profile, baseResumeText, job, grounding.violations),
            null,
            llmOptions
        );
        grounding = verifyResumeGrounding(generated?.resume || {}, sourceText);
        if (!grounding.grounded) {
            throw new Error(`Resume grounding failed after retry: ${grounding.violations.join('; ')}`);
        }
    }

    const html = renderAtsHtml(profile, generated.resume);
    const { dir, filePath } = buildGeneratedPdfPath(userId, job, profile);

    if (!options.skipPdf) {
        await fs.mkdir(dir, { recursive: true });
        const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
        try {
            const page = await browser.newPage();
            await page.setContent(html, { waitUntil: 'networkidle' });
            await page.pdf({
                path: filePath,
                format: 'A4',
                printBackground: true,
                margin: { top: '0.4in', bottom: '0.4in', left: '0.45in', right: '0.45in' },
            });
        } finally {
            await browser.close().catch(() => {});
        }
        console.log(`✅ Grounded tailored resume generated: ${filePath}`);
    }

    return {
        pdfPath: filePath,
        html,
        resumeJson: generated.resume,
        coverLetter: generated.coverLetter || '',
        emailSubject: generated.emailSubject || `Application for ${job?.title || 'Position'} - ${profile?.name || ''}`.trim(),
        coveredKeywords: Array.isArray(generated.coveredKeywords) ? generated.coveredKeywords : [],
        missingKeywords: Array.isArray(generated.missingKeywords) ? generated.missingKeywords : [],
        selectedBaseResumeId: selectedBaseResume?.id || null,
        groundingReport: grounding,
        completeness,
    };
}

async function generateResumeForJob(profile, job, options = {}) {
    const res = await prepareTailoredDocuments(profile, job, options);
    return res.pdfPath;
}

module.exports = {
    prepareTailoredDocuments,
    generateResumeForJob,
    buildGeneratedPdfPath,
    sanitizeFilePart,
};
