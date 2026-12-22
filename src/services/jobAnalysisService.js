const { Op } = require('sequelize');
const { Job, UserProfile, Resume } = require('../models');
const { generateJSON } = require('../services/llm');
const config = require('../config/env');

const FREE_EMAIL_DOMAINS = new Set([
    'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com', 'aol.com', 'protonmail.com', 'icloud.com',
]);

const BIG_BRANDS = [
    'emirates', 'etisalat', 'adnoc', 'emaar', 'dp world', 'majid al futtaim', 'al futtaim',
    'noon', 'careem', 'talabat', 'google', 'microsoft', 'amazon', 'oracle', 'ibm', 'accenture',
    'deloitte', 'pwc', 'kpmg', 'ey', 'mubadala', 'g42', 'first abu dhabi bank', 'emirates nbd',
];

function evaluateScamRules(job) {
    const text = `${job?.title || ''}\n${job?.company || ''}\n${job?.description || ''}`.toLowerCase();
    const reasons = [];
    let severity = 0;

    if (/(registration fee|application fee|security deposit|training fee|medical fee upfront|pay to apply|processing charges|refundable deposit)/i.test(text)) {
        reasons.push('Asks candidate for upfront money or fees');
        severity = Math.max(severity, 2);
    }

    if (/(visa processing fee|visa fee|pay for visa|visa cost borne by candidate|visa charges)/i.test(text)) {
        reasons.push('Mentions candidate-paid visa processing fee (illegal in UAE)');
        severity = Math.max(severity, 2);
    }

    const email = (job?.contactEmail || job?.email || '').toLowerCase().trim();
    const hasEmail = Boolean(email);
    const hasPortal = Boolean(job?.applyUrl && /^https?:\/\//i.test(job.applyUrl));
    if (/(whatsapp|wa\.me\/\d+)/i.test(text) && !hasEmail && (!hasPortal || /whatsapp/i.test(job?.applyUrl || ''))) {
        reasons.push('WhatsApp-only contact without corporate email');
        severity = Math.max(severity, 1);
    } else if (/(send cv on whatsapp|contact on whatsapp only)/i.test(text) && !hasEmail) {
        reasons.push('Requests CV via WhatsApp only');
        severity = Math.max(severity, 1);
    }

    if (email) {
        const domain = email.split('@')[1] || '';
        const companyLower = (job?.company || '').toLowerCase();
        if (FREE_EMAIL_DOMAINS.has(domain) && BIG_BRANDS.some((b) => companyLower.includes(b))) {
            reasons.push(`Free webmail address (${email}) claiming to represent major employer (${job.company})`);
            severity = Math.max(severity, 2);
        }
    }

    const companyLower = (job?.company || '').toLowerCase().trim();
    const vagueCompany = !companyLower || ['unknown', 'confidential', 'n/a', 'hiring', 'private'].includes(companyLower);
    if (vagueCompany) {
        reasons.push('Vague or undisclosed company name');
        severity = Math.max(severity, 1);
    }

    const salMax = Number(job?.salaryMax || 0);
    if ((salMax >= 120000 && /junior|fresher|intern|entry|assistant|data entry|clerk/i.test(job?.title || '')) ||
        /(earn \d+.*daily|weekly payout|guaranteed income|work 1 hour.*aed)/i.test(text)) {
        reasons.push('Unrealistic salary promise for role level');
        severity = Math.max(severity, 2);
    }

    const risk = severity >= 2 ? 'high' : severity === 1 ? 'medium' : 'low';
    return { scamRisk: risk, scamReasons: reasons };
}

const UAE_SKILL_DICTIONARY = [
    'Active Directory', 'Windows 10', 'Windows 11', 'Windows Server', 'Linux', 'macOS',
    'Networking', 'TCP/IP', 'DNS', 'DHCP', 'VPN', 'Firewall', 'Troubleshooting',
    'Ticketing', 'ServiceNow', 'Jira', 'ITIL', 'Hardware Support', 'Printer Support',
    'Microsoft 365', 'Office 365', 'Outlook', 'Remote Desktop', 'CCNA',
    'JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'Express', 'HTML', 'CSS',
    'Tailwind CSS', 'SQL', 'MySQL', 'PostgreSQL', 'MongoDB', 'Git', 'REST API',
    'WordPress', 'PHP', 'Laravel', 'Python', 'Docker', 'AWS',
    'MS Office', 'Excel', 'CRM', 'Salesforce', 'HubSpot', 'B2B Sales', 'Cold Calling',
    'Lead Generation', 'Account Management', 'Customer Service', 'Procurement',
    'Vendor Management', 'Supply Chain', 'Negotiation', 'Export Sales', 'Merchandising',
    'E-commerce', 'Shopify', 'Amazon', 'SEO', 'Digital Marketing', 'Google Analytics',
    'Communication', 'Arabic', 'English', 'UAE Driving License',
];

function extractHeuristicSkills(job, profile, baseResumes = []) {
    const jobText = `${job?.title || ''}\n${job?.description || ''}`;
    const candText = [
        profile?.skills || '',
        profile?.experience || '',
        profile?.projects || '',
        profile?.certifications || '',
        profile?.languages || '',
        profile?.baseResumeText || '',
        ...(baseResumes || []).map((r) => r?.parsedText || ''),
    ].join('\n').toLowerCase();

    const requiredSkills = [];
    const matchedSkills = [];
    const missingSkills = [];

    for (const skill of UAE_SKILL_DICTIONARY) {
        const esc = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`(?:^|[^a-z0-9])${esc}(?:$|[^a-z0-9])`, 'i');
        if (re.test(jobText)) {
            requiredSkills.push(skill);
            if (re.test(candText)) {
                matchedSkills.push(skill);
            } else {
                missingSkills.push(skill);
            }
        }
    }

    return {
        requiredSkills,
        niceToHaveSkills: [],
        matchedSkills,
        missingSkills,
        seniority: job?.fitLevel || 'JUNIOR',
        visaRelocationHints: job?.visaInfo || 'UNSPECIFIED',
        redFlags: [],
        scamRisk: 'low',
        scamReasons: [],
        summary: requiredSkills.length
            ? `Rule-based fit summary: matched ${matchedSkills.length}/${requiredSkills.length} detected skills.`
            : 'Rule-based fit summary computed from role group, fresher fit, visa, and freshness.',
    };
}

function higherRisk(a, b) {
    const rank = { low: 0, medium: 1, high: 2 };
    return (rank[a] || 0) >= (rank[b] || 0) ? a : b;
}

/**
 * Compute deterministic weighted score components for a fresher UAE candidate:
 * - roleGroupFit (0..30)
 * - skillsOverlap (0..30)
 * - fresherFit (0..25)
 * - visaFit (0..10)
 * - freshness (0..5)
 */
function computeWeightedBreakdown(job, profile, llmData = {}, now = new Date()) {
    // 1. Role-group fit (30 pts)
    const targetGroups = (profile?.targetRoleGroups || 'IT_SUPPORT,WEB,NON_IT,WAREHOUSE,DATA_ENTRY,ECOM_OPS').toUpperCase();
    let roleGroupFit = 15;
    if (job?.subCategory && ['IT_SUPPORT', 'WEB', 'NON_IT', 'WAREHOUSE', 'DATA_ENTRY', 'ECOM_OPS'].includes(job.subCategory)) {
        roleGroupFit = targetGroups.includes(job.subCategory) || targetGroups.includes('ALL') || (job.category === 'IT' && targetGroups.includes('IT'))
            ? 30
            : 12;
    } else if (job?.category === 'IT' || job?.category === 'NON_IT') {
        roleGroupFit = 22;
    } else {
        roleGroupFit = 8;
    }

    // 2. Skills overlap (30 pts)
    const matched = Array.isArray(llmData?.matchedSkills) ? llmData.matchedSkills : [];
    const missing = Array.isArray(llmData?.missingSkills) ? llmData.missingSkills : [];
    const totalSkills = matched.length + missing.length;
    let skillsOverlap = 0;
    if (totalSkills > 0) {
        skillsOverlap = Math.round((matched.length / totalSkills) * 30);
    } else if (typeof llmData?.skillsScore === 'number') {
        skillsOverlap = Math.max(0, Math.min(30, Math.round(llmData.skillsScore)));
    }

    // 3. Fresher fit (25 pts)
    const fitLevel = job?.fitLevel || 'JUNIOR';
    const fresherFit = fitLevel === 'FRESHER_FRIENDLY' ? 25 : fitLevel === 'JUNIOR' ? 18 : 2;

    // 4. Visa fit (10 pts)
    const userVisa = (profile?.visaStatus || '').toLowerCase();
    const jobVisa = (job?.visaInfo || 'UNSPECIFIED').toUpperCase();
    let visaFit = 8;
    if (jobVisa === 'VISA_PROVIDED') {
        visaFit = 10;
    } else if (jobVisa === 'UNSPECIFIED') {
        visaFit = 8;
    } else if (jobVisa === 'TRANSFERABLE_VISA') {
        if (userVisa.includes('residence')) visaFit = 10;
        else if (userVisa.includes('visit')) visaFit = 5;
        else visaFit = 2; // In India
    } else if (jobVisa === 'UAE_RESIDENTS_ONLY') {
        if (userVisa.includes('residence') || userVisa.includes('visit')) visaFit = 9;
        else visaFit = 0; // In India -> rank lower without hiding
    }

    // 5. Posting freshness (5 pts)
    const refDateStr = job?.postedAtDate || job?.createdAt;
    let freshness = 3;
    let within48h = false;
    if (refDateStr) {
        const dt = new Date(refDateStr);
        if (!Number.isNaN(dt.getTime())) {
            const ageHours = (now.getTime() - dt.getTime()) / (1000 * 60 * 60);
            if (ageHours <= 48) {
                freshness = 5;
                within48h = true;
            } else if (ageHours <= 24 * 7) {
                freshness = 3;
            } else if (ageHours <= 24 * 14) {
                freshness = 1;
            } else {
                freshness = 0;
            }
        }
    }

    const total = Math.max(0, Math.min(100, roleGroupFit + skillsOverlap + fresherFit + visaFit + freshness));
    return {
        breakdown: { roleGroupFit, skillsOverlap, fresherFit, visaFit, freshness, total },
        total,
        within48h,
    };
}

function isApplyTodayEligible(job, matchScore, scamRisk, within48h) {
    return scamRisk !== 'high' && matchScore >= 65 && within48h && job?.fitLevel !== 'EXPERIENCED';
}

async function analyzeJob(job, profile = null, baseResumes = [], options = {}) {
    const ruleScam = evaluateScamRules(job);
    const description = (job?.description || '').trim();
    const now = options.now || new Date();

    if (!description) {
        const { breakdown, total, within48h } = computeWeightedBreakdown(job, profile, {}, now);
        const applyToday = isApplyTodayEligible(job, total, ruleScam.scamRisk, within48h);
        const fallbackReason = {
            summary: 'No job description available yet for deep skill matching.',
            breakdown,
            requiredSkills: [],
            niceToHaveSkills: [],
            matchedSkills: [],
            missingSkills: [],
            seniority: job?.fitLevel || 'JUNIOR',
            visaRelocationHints: job?.visaInfo || 'UNSPECIFIED',
            redFlags: ruleScam.scamReasons,
        };
        if (typeof job?.update === 'function') {
            await job.update({
                scamRisk: ruleScam.scamRisk,
                scamReasons: ruleScam.scamReasons.length ? JSON.stringify(ruleScam.scamReasons) : null,
                matchScore: total,
                matchReason: JSON.stringify(fallbackReason),
                applyToday,
                analyzedAt: now,
            });
        }
        return { ...ruleScam, matchScore: total, applyToday, breakdown, analysis: fallbackReason };
    }

    const resumeSummary = (baseResumes || [])
        .slice(0, 3)
        .map((r) => `Resume "${r.originalName}": ${(r.parsedText || '').slice(0, 1200)}`)
        .join('\n\n');

    const profileSummary = profile ? {
        title: profile.title,
        location: profile.location,
        skills: profile.skills,
        experience: (profile.experience || '').slice(0, 2000),
        projects: profile.projects,
        education: profile.education,
        certifications: profile.certifications,
        visaStatus: profile.visaStatus,
    } : 'No user profile configured.';

    const prompt = `You are a UAE fresher career advisor and job fraud detector.
Analyze this job posting against the candidate profile and resumes.

JOB:
Title: ${job.title}
Company: ${job.company || 'Unknown'}
Location: ${job.location || 'UAE'}
Track: ${job.category || 'UNKNOWN'} / ${job.subCategory || 'OTHER'}
Fresher Fit: ${job.fitLevel || 'JUNIOR'}
Visa Tag: ${job.visaInfo || 'UNSPECIFIED'}
Salary: ${job.salaryRange || 'Not specified'}
Contact Email: ${job.contactEmail || job.email || 'None'}
Description:
"""
${description.slice(0, 4500)}
"""

CANDIDATE PROFILE:
${JSON.stringify(profileSummary)}

UPLOADED RESUMES:
${resumeSummary || 'None'}

Return STRICT JSON with exact keys:
{
  "requiredSkills": ["short skill names"],
  "niceToHaveSkills": ["..."],
  "seniority": "Fresher|Junior|Mid|Senior",
  "visaRelocationHints": "string or null",
  "matchedSkills": ["skills from requiredSkills that candidate genuinely has"],
  "missingSkills": ["skills from requiredSkills that candidate lacks"],
  "redFlags": ["..."],
  "scamRisk": "low|medium|high",
  "scamReasons": ["..."],
  "summary": "2 concise sentences explaining fit for a 0-2 year UAE fresher"
}`;

    let llmResult;
    try {
        llmResult = await generateJSON(prompt, null, { temperature: 0.1, ...options });
    } catch (llmErr) {
        console.warn(`⚠️ LLM analysis unavailable (${llmErr.message}), using deterministic skill fallback.`);
        llmResult = extractHeuristicSkills(job, profile, baseResumes);
    }
    const llmRisk = ['low', 'medium', 'high'].includes(llmResult?.scamRisk) ? llmResult.scamRisk : 'low';
    const combinedRisk = higherRisk(ruleScam.scamRisk, llmRisk);
    const combinedScamReasons = [...new Set([
        ...ruleScam.scamReasons,
        ...(Array.isArray(llmResult?.scamReasons) ? llmResult.scamReasons : []),
    ])];

    const { breakdown, total, within48h } = computeWeightedBreakdown(job, profile, llmResult, now);
    const applyToday = isApplyTodayEligible(job, total, combinedRisk, within48h);

    const analysisPayload = {
        summary: llmResult?.summary || '',
        breakdown,
        requiredSkills: Array.isArray(llmResult?.requiredSkills) ? llmResult.requiredSkills : [],
        niceToHaveSkills: Array.isArray(llmResult?.niceToHaveSkills) ? llmResult.niceToHaveSkills : [],
        matchedSkills: Array.isArray(llmResult?.matchedSkills) ? llmResult.matchedSkills : [],
        missingSkills: Array.isArray(llmResult?.missingSkills) ? llmResult.missingSkills : [],
        seniority: llmResult?.seniority || job?.fitLevel || 'JUNIOR',
        visaRelocationHints: llmResult?.visaRelocationHints || job.visaInfo || 'UNSPECIFIED',
        redFlags: Array.isArray(llmResult?.redFlags) ? llmResult.redFlags : combinedScamReasons,
    };

    if (typeof job?.update === 'function') {
        await job.update({
            matchScore: total,
            matchReason: JSON.stringify(analysisPayload),
            scamRisk: combinedRisk,
            scamReasons: combinedScamReasons.length ? JSON.stringify(combinedScamReasons) : null,
            applyToday,
            analyzedAt: now,
        });
    }

    return {
        matchScore: total,
        applyToday,
        breakdown,
        scamRisk: combinedRisk,
        scamReasons: combinedScamReasons,
        analysis: analysisPayload,
    };
}

async function analyzePendingJobs(userId, options = {}) {
    const cap = options.limit || config.scraper.maxAnalysisPerRun || 25;
    const profile = await UserProfile.findOne({ where: { userId } });
    const resumes = await Resume.findAll({ where: { userId }, attributes: ['id', 'originalName', 'parsedText'] });

    const jobs = await Job.findAll({
        where: {
            userId,
            description: { [Op.ne]: null },
            analyzedAt: null,
        },
        order: [['id', 'DESC']],
        limit: cap,
    });

    const analyzed = [];
    for (const job of jobs) {
        try {
            const res = await analyzeJob(job, profile, resumes, options);
            analyzed.push({ jobId: job.id, ...res });
        } catch (err) {
            console.error(`⚠️ Analysis failed for job ${job.id}: ${err.message}`);
        }
    }
    return analyzed;
}

module.exports = {
    evaluateScamRules,
    extractHeuristicSkills,
    computeWeightedBreakdown,
    isApplyTodayEligible,
    analyzeJob,
    analyzePendingJobs,
};
