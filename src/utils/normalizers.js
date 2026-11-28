const crypto = require('crypto');

const UAE_EMIRATES = [
    { name: 'Dubai', patterns: ['dubai', 'jebel ali', 'business bay', 'difc', 'deira', 'bur dubai', 'jlt', 'dmcc', 'al quoz', 'media city', 'internet city', 'silicon oasis'] },
    { name: 'Abu Dhabi', patterns: ['abu dhabi', 'abudhabi', 'al ain', 'musaffah', 'khalifa city', 'yas island', 'masdar'] },
    { name: 'Sharjah', patterns: ['sharjah', 'saif zone', 'hamriyah'] },
    { name: 'Ajman', patterns: ['ajman'] },
    { name: 'Ras Al Khaimah', patterns: ['ras al khaimah', 'ras al-khaimah', 'rak'] },
    { name: 'Fujairah', patterns: ['fujairah'] },
    { name: 'Umm Al Quwain', patterns: ['umm al quwain', 'umm al-quwain', 'uaq'] },
];

const GCC_COUNTRIES = [
    { country: 'UAE', patterns: ['uae', 'united arab emirates', 'u.a.e'] },
    { country: 'Saudi Arabia', patterns: ['saudi arabia', 'ksa', 'riyadh', 'jeddah', 'dammam', 'khobar', 'neom', 'jubail'] },
    { country: 'Qatar', patterns: ['qatar', 'doha', 'lusail'] },
    { country: 'Kuwait', patterns: ['kuwait', 'kuwait city', 'hawalli', 'salmiya'] },
    { country: 'Oman', patterns: ['oman', 'muscat', 'sohar', 'salalah'] },
    { country: 'Bahrain', patterns: ['bahrain', 'manama', 'muharraq'] },
];

const CURRENCY_TO_AED = {
    AED: 1,
    DHS: 1,
    SAR: 0.98,
    QAR: 1.01,
    OMR: 9.54,
    BHD: 9.74,
    KWD: 11.95,
    USD: 3.67,
    '$': 3.67,
    EUR: 4.0,
    GBP: 4.65,
    INR: 0.044,
};

/**
 * Normalize raw location string into { country, emirate, city }.
 */
function normalizeLocation(raw) {
    const text = (raw || '').trim();
    const lower = text.toLowerCase();

    if (!text) {
        return { country: null, emirate: null, city: null };
    }

    for (const em of UAE_EMIRATES) {
        for (const p of em.patterns) {
            const re = new RegExp(`\\b${p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
            if (re.test(lower)) {
                return {
                    country: 'UAE',
                    emirate: em.name,
                    city: em.name,
                };
            }
        }
    }

    for (const g of GCC_COUNTRIES) {
        for (const p of g.patterns) {
            const re = new RegExp(`\\b${p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
            if (re.test(lower)) {
                const firstPart = text.split(',')[0].trim();
                const city = firstPart && firstPart.toLowerCase() !== g.country.toLowerCase() ? firstPart : null;
                return {
                    country: g.country,
                    emirate: null,
                    city,
                };
            }
        }
    }

    if (/\bremote\b/i.test(lower)) {
        return { country: null, emirate: null, city: 'Remote' };
    }

    return {
        country: null,
        emirate: null,
        city: text.split(',')[0].trim() || null,
    };
}

/**
 * Parse raw salary text into monthly AED { salaryMin, salaryMax, salaryCurrency, salaryRange }.
 */
function normalizeSalary(raw) {
    if (!raw || typeof raw !== 'string') {
        return { salaryMin: null, salaryMax: null, salaryCurrency: 'AED', salaryRange: null };
    }

    const cleaned = raw.replace(/\s+/g, ' ').trim();
    if (!cleaned || /negotiable|competitive|confidential|unspecified|not disclosed/i.test(cleaned)) {
        return { salaryMin: null, salaryMax: null, salaryCurrency: 'AED', salaryRange: cleaned || null };
    }

    let currency = 'AED';
    for (const code of Object.keys(CURRENCY_TO_AED)) {
        if (code === '$') {
            if (cleaned.includes('$') && !/AED|SAR|QAR|KWD|OMR|BHD/i.test(cleaned)) {
                currency = 'USD';
                break;
            }
        } else if (new RegExp(`\\b${code}\\b`, 'i').test(cleaned)) {
            currency = code === 'DHS' ? 'AED' : code;
            break;
        }
    }

    const numMatches = [...cleaned.matchAll(/(\d+(?:[.,]\d+)?)\s*(k)?/gi)]
        .map((m) => {
            let val = parseFloat(m[1].replace(/,/g, ''));
            if (m[2]) val *= 1000;
            return val;
        })
        .filter((n) => Number.isFinite(n) && n >= 100);

    if (numMatches.length === 0) {
        return { salaryMin: null, salaryMax: null, salaryCurrency: 'AED', salaryRange: cleaned };
    }

    let minVal = numMatches[0];
    let maxVal = numMatches.length > 1 ? Math.max(numMatches[0], numMatches[1]) : numMatches[0];
    if (numMatches.length > 1) {
        minVal = Math.min(numMatches[0], numMatches[1]);
    }

    const isAnnual = /\b(year|yearly|annum|p\.a\.|pa|annual)\b/i.test(cleaned);
    const isDaily = /\b(day|daily)\b/i.test(cleaned);
    const isHourly = /\b(hour|hr|hourly)\b/i.test(cleaned);

    if (isAnnual) {
        minVal /= 12;
        maxVal /= 12;
    } else if (isDaily) {
        minVal *= 22;
        maxVal *= 22;
    } else if (isHourly) {
        minVal *= 160;
        maxVal *= 160;
    }

    const factor = CURRENCY_TO_AED[currency] || 1;
    return {
        salaryMin: Math.round(minVal * factor),
        salaryMax: Math.round(maxVal * factor),
        salaryCurrency: 'AED',
        salaryRange: cleaned,
    };
}

/**
 * Parse raw experience text into { experienceMin, experienceMax } in years.
 */
function normalizeExperience(raw) {
    if (raw === null || raw === undefined) {
        return { experienceMin: null, experienceMax: null };
    }
    const text = String(raw).trim();
    if (!text) return { experienceMin: null, experienceMax: null };

    if (/fresher|entry|graduate|no experience/i.test(text) && !/\d/.test(text)) {
        return { experienceMin: 0, experienceMax: 1 };
    }

    const range = text.match(/(\d+)\s*(?:-|to|–)\s*(\d+)\s*(?:\+?\s*(?:years?|yrs?))?/i);
    if (range) {
        const a = parseInt(range[1], 10);
        const b = parseInt(range[2], 10);
        return { experienceMin: Math.min(a, b), experienceMax: Math.max(a, b) };
    }

    const plus = text.match(/(\d+)\s*\+?\s*(?:years?|yrs?)/i) || text.match(/(?:min(?:imum)?|at least)\s*(\d+)/i);
    if (plus) {
        const n = parseInt(plus[1], 10);
        return { experienceMin: n, experienceMax: null };
    }

    return { experienceMin: null, experienceMax: null };
}

/**
 * Compute deterministic SHA-256 hash of (title + company + emirate) for deduplication.
 */
function computeDedupeHash(title, company, emirate) {
    const key = [title, company, emirate]
        .map((v) => (v || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim())
        .join('|');
    return crypto.createHash('sha256').update(key).digest('hex');
}

function computeDescriptionHash(description) {
    if (!description) return null;
    const normalized = String(description).replace(/\s+/g, ' ').trim();
    return crypto.createHash('sha256').update(normalized).digest('hex');
}

/**
 * Extract valid employer/recruiter contact emails from text, ignoring placeholder/asset emails.
 */
function extractEmailsFromText(text) {
    if (!text) return [];
    const matches = String(text).match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
    const blockedDomains = ['example.com', 'sentry.io', 'wixpress.com', 'schema.org', 'w3.org'];
    const blockedExtensions = ['.png', '.jpg', '.jpeg', '.svg', '.webp', '.gif'];

    const unique = [];
    for (const rawEmail of matches) {
        const email = rawEmail.toLowerCase();
        const domain = email.split('@')[1] || '';
        if (blockedDomains.some((d) => domain.endsWith(d))) continue;
        if (blockedExtensions.some((ext) => email.endsWith(ext))) continue;
        if (/^(noreply|no-reply|donotreply)@/i.test(email)) continue;
        if (!unique.includes(email)) unique.push(email);
    }
    return unique;
}

/**
 * Convert posted date text ("2 days ago", "Today", ISO string) to YYYY-MM-DD.
 */
function parsePostedDate(raw, now = new Date()) {
    if (!raw) return null;
    const str = String(raw).trim();
    if (!str) return null;

    const lower = str.toLowerCase();
    if (/just now|today|hour|minute|min ago/i.test(lower)) {
        return now.toISOString().slice(0, 10);
    }
    if (/yesterday/i.test(lower)) {
        const d = new Date(now.getTime() - 86400000);
        return d.toISOString().slice(0, 10);
    }
    const daysMatch = lower.match(/(\d+)\s*\+?\s*days?\s*ago/i);
    if (daysMatch) {
        const d = new Date(now.getTime() - parseInt(daysMatch[1], 10) * 86400000);
        return d.toISOString().slice(0, 10);
    }
    const weeksMatch = lower.match(/(\d+)\s*\+?\s*weeks?\s*ago/i);
    if (weeksMatch) {
        const d = new Date(now.getTime() - parseInt(weeksMatch[1], 10) * 7 * 86400000);
        return d.toISOString().slice(0, 10);
    }
    const monthsMatch = lower.match(/(\d+)\s*\+?\s*months?\s*ago/i);
    if (monthsMatch) {
        const d = new Date(now.getTime() - parseInt(monthsMatch[1], 10) * 30 * 86400000);
        return d.toISOString().slice(0, 10);
    }

    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
        return parsed.toISOString().slice(0, 10);
    }
    return null;
}

/**
 * Extract structured UAE visa tag:
 * VISA_PROVIDED | UAE_RESIDENTS_ONLY | TRANSFERABLE_VISA | UNSPECIFIED
 */
function extractVisaTag(text) {
    if (!text) return 'UNSPECIFIED';
    const str = String(text);
    if (/(uae residents only|must be in uae|currently in uae|candidates in uae only|inside uae only|uae experience mandatory|local candidates only|only uae residents)/i.test(str)) {
        return 'UAE_RESIDENTS_ONLY';
    }
    if (/(transferable visa|own visa|freelance visa|husband.?s visa|father.?s visa|spouse visa|cancelled visa)/i.test(str)) {
        return 'TRANSFERABLE_VISA';
    }
    if (/(visa provided|employment visa|company visa|visa sponsorship|work visa provided|we provide visa|relocation.*visa)/i.test(str)) {
        return 'VISA_PROVIDED';
    }
    return 'UNSPECIFIED';
}

/**
 * Detect walk-in interviews and extract date, time, and venue snippet.
 */
function extractWalkIn(title, text) {
    const combined = `${title || ''}\n${text || ''}`;
    const isWalkIn = /\b(walk[\s-]?in\s+interview|walk[\s-]?in\s+drive|walk[\s-]?in|open\s+day\s+recruitment)\b/i.test(combined);
    if (!isWalkIn) {
        return { walkIn: false, walkInDetails: null };
    }

    const detailsParts = [];
    const dateMatch = combined.match(/(?:date|on)\s*[:\-]?\s*([A-Za-z0-9,\s–-]{4,40}(?:202\d|nov|dec|jan|feb|mar|apr|may|jun|jul|aug|sep|oct)[A-Za-z0-9,\s–-]{0,25})/i)
        || (title || '').match(/(\d{1,2}(?:st|nd|rd|th)?(?:\s*[-–]\s*\d{1,2}(?:st|nd|rd|th)?)?\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s*202\d)/i);
    if (dateMatch) detailsParts.push(`Date: ${dateMatch[1].trim()}`);

    const timeMatch = combined.match(/(?:time|timing)\s*[:\-]?\s*([0-9:.\s]+(?:am|pm)\s*(?:to|-|–)\s*[0-9:.\s]+(?:am|pm))/i)
        || combined.match(/(\d{1,2}(?::\d{2})?\s*(?:am|pm)\s*(?:to|-|–)\s*\d{1,2}(?::\d{2})?\s*(?:am|pm))/i);
    if (timeMatch) detailsParts.push(`Time: ${timeMatch[1].trim()}`);

    const venueMatch = combined.match(/(?:venue|location|address)\s*[:\-]\s*([^\n]{5,140})/i);
    if (venueMatch) detailsParts.push(`Venue: ${venueMatch[1].trim()}`);

    const walkInDetails = detailsParts.length > 0
        ? detailsParts.join(' | ').slice(0, 400)
        : combined.replace(/\s+/g, ' ').trim().slice(0, 220);

    return { walkIn: true, walkInDetails };
}

const AGENCY_KEYWORDS = [
    'recruitment', 'recruiting', 'staffing', 'consultancy', 'consulting',
    'manpower', 'talent solutions', 'talent acquisition', 'executive search',
    'hr solutions', 'human resources solutions', 'placements', 'headhunt',
    'michael page', 'robert half', 'hays', 'antal', 'charterhouse', 'kintec',
    'bac middle east', 'tasc outsourcing', 'dulsco', 'transguard', 'nadia global',
    'people connect', 'innovations group', 'jps', 'kershaw leonard',
];

function detectRecruitmentAgency(company, description = '') {
    const comp = (company || '').toLowerCase();
    if (AGENCY_KEYWORDS.some((kw) => comp.includes(kw))) {
        return true;
    }
    const descHead = (description || '').slice(0, 600).toLowerCase();
    if (/on behalf of (?:our|a) client|our client is looking|recruitment agency|executive search firm/i.test(descHead)) {
        return true;
    }
    return false;
}

module.exports = {
    UAE_EMIRATES,
    normalizeLocation,
    normalizeSalary,
    normalizeExperience,
    computeDedupeHash,
    computeDescriptionHash,
    extractEmailsFromText,
    parsePostedDate,
    extractVisaTag,
    extractWalkIn,
    detectRecruitmentAgency,
};
