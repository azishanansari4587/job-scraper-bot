const { Job, UserProfile, Resume } = require('../models');

/**
 * Aggregate top 15 demanded skills from stored jobAnalysisService outputs across target jobs,
 * comparing each skill against the user's profile + uploaded resumes.
 * Strictly uses stored DB data only.
 */
function buildSkillGapReport(jobs = [], profile = null, resumes = []) {
    const candidateText = [
        profile?.skills || '',
        profile?.experience || '',
        profile?.projects || '',
        profile?.certifications || '',
        profile?.baseResumeText || '',
        ...(resumes || []).map((r) => r?.parsedText || ''),
    ]
        .join('\n')
        .toLowerCase();

    const skillMap = new Map();
    let analyzedJobsCount = 0;

    for (const job of jobs) {
        let parsed = null;
        if (job?.matchReason) {
            try {
                parsed = typeof job.matchReason === 'string' ? JSON.parse(job.matchReason) : job.matchReason;
            } catch {
                parsed = null;
            }
        }
        if (!parsed) continue;

        const required = Array.isArray(parsed.requiredSkills) ? parsed.requiredSkills : [];
        const matched = new Set((Array.isArray(parsed.matchedSkills) ? parsed.matchedSkills : []).map((s) => String(s).toLowerCase().trim()));
        if (required.length === 0 && matched.size === 0 && (!Array.isArray(parsed.missingSkills) || parsed.missingSkills.length === 0)) {
            continue;
        }
        analyzedJobsCount++;

        const combinedSkills = new Set([
            ...required,
            ...(Array.isArray(parsed.matchedSkills) ? parsed.matchedSkills : []),
            ...(Array.isArray(parsed.missingSkills) ? parsed.missingSkills : []),
        ]);

        const seenInJob = new Set();
        for (const rawSkill of combinedSkills) {
            const label = String(rawSkill || '').trim();
            if (!label) continue;
            const key = label.toLowerCase();
            if (seenInJob.has(key)) continue;
            seenInJob.add(key);

            const entry = skillMap.get(key) || { skill: label, jobCount: 0, hasSkill: false };
            entry.jobCount += 1;
            const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const inCandidateText = candidateText
                ? new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(candidateText)
                : false;
            if (matched.has(key) || inCandidateText) {
                entry.hasSkill = true;
            }
            skillMap.set(key, entry);
        }
    }

    const topSkills = [...skillMap.values()]
        .sort((a, b) => b.jobCount - a.jobCount || a.skill.localeCompare(b.skill))
        .slice(0, 15);

    return {
        totalTargetJobs: jobs.length,
        analyzedJobsCount,
        topSkills,
        haveCount: topSkills.filter((s) => s.hasSkill).length,
        missingCount: topSkills.filter((s) => !s.hasSkill).length,
    };
}

async function getSkillGapForUser(userId, options = {}) {
    const where = { userId };
    if (!options.includeExperienced) {
        where.fitLevel = ['FRESHER_FRIENDLY', 'JUNIOR'];
    }
    const [jobs, profile, resumes] = await Promise.all([
        Job.findAll({ where, attributes: ['id', 'title', 'category', 'subCategory', 'fitLevel', 'matchReason'] }),
        UserProfile.findOne({ where: { userId } }),
        Resume.findAll({ where: { userId }, attributes: ['id', 'parsedText'] }),
    ]);

    return buildSkillGapReport(jobs, profile, resumes);
}

module.exports = {
    buildSkillGapReport,
    getSkillGapForUser,
};
