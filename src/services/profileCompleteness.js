/**
 * Profile Completeness Gate before any CV or Cover Letter generation.
 * Never invents missing facts; blocks generation until education, skills, and >=1 project or work entry exist.
 */

function parseProjectsList(rawProjects) {
    if (!rawProjects) return [];
    if (Array.isArray(rawProjects)) return rawProjects.filter((p) => p && (p.name || p.title || p.description));
    const str = String(rawProjects).trim();
    if (!str) return [];
    try {
        const parsed = JSON.parse(str);
        if (Array.isArray(parsed)) return parsed.filter((p) => p && (p.name || p.title || p.description));
    } catch {
        // Plain-text project lines
    }
    return str.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line) => ({ name: line }));
}

function evaluateProfileCompleteness(profile, baseResumes = []) {
    const resumeText = (baseResumes || []).map((r) => r?.parsedText || '').join('\n').trim();
    const hasResumeFallback = resumeText.length >= 120;

    const hasName = Boolean((profile?.name || '').trim());
    const hasEmail = Boolean((profile?.email || '').trim());
    const hasPhone = Boolean((profile?.phone || '').trim());
    const hasLocation = Boolean((profile?.location || '').trim());
    const hasContact = hasName && hasEmail && (hasPhone || hasLocation);

    const hasEducation = Boolean((profile?.education || '').trim()) || (hasResumeFallback && /\b(university|college|b\.?tech|b\.?sc|b\.?e\.?|bachelor|master|diploma|degree)\b/i.test(resumeText));
    const hasSkills = Boolean((profile?.skills || '').trim()) || (hasResumeFallback && resumeText.length >= 150);

    const projects = parseProjectsList(profile?.projects);
    const hasProjects = projects.length > 0;
    const hasExperience = Boolean((profile?.experience || '').trim()) || (hasResumeFallback && /\b(intern|freelance|experience|developer|engineer|worked)\b/i.test(resumeText));

    const hasCertifications = Boolean((profile?.certifications || '').trim());
    const hasLanguages = Boolean((profile?.languages || '').trim());

    const missingRequired = [];
    if (!hasContact) missingRequired.push('contact details (name, email, phone/location)');
    if (!hasEducation) missingRequired.push('education');
    if (!hasSkills) missingRequired.push('skills');
    if (!hasProjects && !hasExperience) missingRequired.push('at least one project or internship/work entry');

    const missingRecommended = [];
    if (!hasProjects) missingRecommended.push('projects (name, stack, what you built, link)');
    if (!hasExperience) missingRecommended.push('internships / freelance experience');
    if (!hasCertifications) missingRecommended.push('certifications');
    if (!hasLanguages) missingRecommended.push('languages');

    return {
        completeForCv: missingRequired.length === 0,
        missingRequired,
        missingRecommended,
        checks: {
            contact: hasContact,
            education: hasEducation,
            skills: hasSkills,
            projects: hasProjects,
            experience: hasExperience,
            certifications: hasCertifications,
            languages: hasLanguages,
        },
    };
}

module.exports = {
    parseProjectsList,
    evaluateProfileCompleteness,
};
