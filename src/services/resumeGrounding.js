/**
 * Truthfulness / grounding verifier for generated resume JSON.
 * Ensures companies, dates, numbers/metrics, skills/tools, and degrees exist in the user's real source text.
 */

function normalizeForMatch(text) {
    return String(text || '')
        .toLowerCase()
        .replace(/[^a-z0-9.+/#%-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function buildSourceText(profile, baseResumes = []) {
    const parts = [
        profile?.name,
        profile?.email,
        profile?.phone,
        profile?.location,
        profile?.title,
        profile?.skills,
        profile?.experience,
        profile?.projects,
        profile?.education,
        profile?.certifications,
        profile?.languages,
        profile?.baseResumeText,
        profile?.visaStatus,
        profile?.linkedinUrl,
        profile?.portfolioUrl,
        ...(baseResumes || []).map((r) => r?.parsedText || ''),
    ];
    return parts.filter(Boolean).join('\n');
}

function tokenExistsInSource(token, normalizedSource, compactSource) {
    const clean = normalizeForMatch(token);
    if (!clean) return true;
    if (normalizedSource.includes(clean)) return true;
    const compactToken = clean.replace(/[^a-z0-9]/g, '');
    if (compactToken.length >= 2 && compactSource.includes(compactToken)) return true;

    // For multi-word phrases (like degrees/titles), verify significant words (>=3 chars) exist in source
    const words = clean.split(' ').filter((w) => w.length >= 3 && !['and', 'the', 'for', 'with', 'inc', 'llc', 'ltd', 'fzco'].includes(w));
    if (words.length >= 2) {
        return words.every((w) => normalizedSource.includes(w));
    }
    return false;
}

function extractNumbersAndYears(text) {
    if (!text) return [];
    const matches = String(text).match(/\b\d+(?:\.\d+)?%?\b/g) || [];
    return [...new Set(matches)];
}

/**
 * Verify every company, date/year, numeric metric, skill/tool, and credential in resumeJson
 * exists in the candidate's real source profile + uploaded resumes.
 */
function verifyResumeGrounding(resumeJson, sourceText) {
    const normalizedSource = normalizeForMatch(sourceText);
    const compactSource = normalizedSource.replace(/[^a-z0-9]/g, '');
    const sourceNumbers = new Set(extractNumbersAndYears(sourceText).map((n) => n.replace(/%$/, '')));

    const violations = [];

    // 1. Skills / tools
    for (const skill of Array.isArray(resumeJson?.skills) ? resumeJson.skills : []) {
        if (!tokenExistsInSource(skill, normalizedSource, compactSource)) {
            violations.push(`Skill/tool not in source: "${skill}"`);
        }
    }

    // 2. Experience entries: company, title, dates, numbers in bullets
    for (const exp of Array.isArray(resumeJson?.experience) ? resumeJson.experience : []) {
        if (exp?.company && !tokenExistsInSource(exp.company, normalizedSource, compactSource)) {
            violations.push(`Company not in source: "${exp.company}"`);
        }
        if (exp?.title && !tokenExistsInSource(exp.title, normalizedSource, compactSource)) {
            violations.push(`Job title not in source: "${exp.title}"`);
        }
        for (const num of extractNumbersAndYears(exp?.dates || '')) {
            const bare = num.replace(/%$/, '');
            if (!sourceNumbers.has(bare)) {
                violations.push(`Date/year "${num}" in "${exp.dates}" not in source`);
            }
        }
        for (const bullet of Array.isArray(exp?.bullets) ? exp.bullets : []) {
            for (const num of extractNumbersAndYears(bullet)) {
                const bare = num.replace(/%$/, '');
                if (!sourceNumbers.has(bare)) {
                    violations.push(`Numeric metric "${num}" in bullet not in source`);
                }
            }
        }
    }

    // 3. Projects: name & numeric metrics
    for (const proj of Array.isArray(resumeJson?.projects) ? resumeJson.projects : []) {
        if (proj?.name && !tokenExistsInSource(proj.name, normalizedSource, compactSource)) {
            violations.push(`Project not in source: "${proj.name}"`);
        }
        for (const bullet of Array.isArray(proj?.bullets) ? proj.bullets : []) {
            for (const num of extractNumbersAndYears(bullet)) {
                const bare = num.replace(/%$/, '');
                if (!sourceNumbers.has(bare)) {
                    violations.push(`Project numeric metric "${num}" not in source`);
                }
            }
        }
    }

    // 4. Education & certifications
    for (const edu of Array.isArray(resumeJson?.education) ? resumeJson.education : []) {
        if (edu?.degree && !tokenExistsInSource(edu.degree, normalizedSource, compactSource)) {
            violations.push(`Degree/credential not in source: "${edu.degree}"`);
        }
        if (edu?.institution && !tokenExistsInSource(edu.institution, normalizedSource, compactSource)) {
            violations.push(`Institution not in source: "${edu.institution}"`);
        }
        for (const num of extractNumbersAndYears(edu?.dates || '')) {
            const bare = num.replace(/%$/, '');
            if (!sourceNumbers.has(bare)) {
                violations.push(`Education year "${num}" not in source`);
            }
        }
    }

    for (const cert of Array.isArray(resumeJson?.certifications) ? resumeJson.certifications : []) {
        if (cert && !tokenExistsInSource(cert, normalizedSource, compactSource)) {
            violations.push(`Certification not in source: "${cert}"`);
        }
    }

    // 5. Summary numbers
    for (const num of extractNumbersAndYears(resumeJson?.summary || '')) {
        const bare = num.replace(/%$/, '');
        if (!sourceNumbers.has(bare)) {
            violations.push(`Summary numeric claim "${num}" not in source`);
        }
    }

    return {
        grounded: violations.length === 0,
        violations: [...new Set(violations)],
    };
}

module.exports = {
    buildSourceText,
    verifyResumeGrounding,
    normalizeForMatch,
};
