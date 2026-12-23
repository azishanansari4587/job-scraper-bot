const { generateJSON } = require('../services/llm');

const IT_SUPPORT_KEYWORDS = [
    'it support', 'it helpdesk', 'helpdesk', 'help desk', 'service desk',
    'desktop support', 'technical support', 'it technician', 'network support',
    'it support trainee', 'system administrator', 'sysadmin', 'hardware support',
    'l1 support', 'l2 support', 'troubleshoot', 'active directory', 'ticketing',
];

const WEB_KEYWORDS = [
    'web developer', 'frontend', 'front-end', 'front end', 'react', 'next.js', 'nextjs',
    'node.js', 'nodejs', 'full stack', 'full-stack', 'fullstack', 'mern', 'mean',
    'wordpress', 'javascript developer', 'typescript', 'software engineer', 'software developer',
    'trainee software', 'graduate software', 'application developer', 'html', 'css', 'express',
    'php developer', 'laravel', 'vue', 'angular', 'backend developer', 'back-end',
];

const NON_IT_KEYWORDS = [
    'sales executive', 'business development', 'customer service', 'customer support',
    'admin', 'coordinator', 'front desk', 'receptionist', 'secretary', 'office assistant',
    'procurement', 'purchasing', 'buyer', 'merchandiser', 'merchandising', 'export sales',
    'marketing', 'accountant', 'finance', 'hr', 'human resources',
    'logistics', 'hospitality', 'retail', 'telecaller', 'telesales',
];

const WAREHOUSE_KEYWORDS = [
    'warehouse', 'storekeeper', 'store keeper', 'forklift', 'picker', 'packer', 'pick and pack',
    'inventory', 'stock controller', 'loader', 'dispatch', 'material handler', 'godown',
];

const DATA_ENTRY_KEYWORDS = [
    'data entry', 'data encoder', 'encoder', 'back office', 'back-office', 'typist',
    'document controller', 'mis executive', 'order processing', 'data operator',
];

const ECOM_OPS_KEYWORDS = [
    'e-commerce', 'ecommerce', 'amazon', 'noon', 'shopify', 'online store', 'marketplace',
    'catalog', 'catalogue', 'listing', 'order fulfillment', 'seller central',
];

const titleClassificationCache = new Map();
const fitLevelCache = new Map();

function countMatches(text, keywords) {
    let hits = 0;
    for (const kw of keywords) {
        const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i');
        if (re.test(text)) hits++;
    }
    return hits;
}

/**
 * Deterministic rule-based classification:
 * category = IT | NON_IT | UNKNOWN
 * subCategory = IT_SUPPORT | WEB | WAREHOUSE | DATA_ENTRY | ECOM_OPS | NON_IT | OTHER
 */
function classifyJobByRules(job) {
    const title = (job?.title || '').toLowerCase();
    const desc = (job?.description || '').toLowerCase().slice(0, 1500);

    // Specific blue-collar groups come first so they win ties against generic NON_IT.
    const scores = {
        WAREHOUSE: countMatches(title, WAREHOUSE_KEYWORDS) * 3 + countMatches(desc, WAREHOUSE_KEYWORDS),
        DATA_ENTRY: countMatches(title, DATA_ENTRY_KEYWORDS) * 3 + countMatches(desc, DATA_ENTRY_KEYWORDS),
        ECOM_OPS: countMatches(title, ECOM_OPS_KEYWORDS) * 3 + countMatches(desc, ECOM_OPS_KEYWORDS),
        IT_SUPPORT: countMatches(title, IT_SUPPORT_KEYWORDS) * 3 + countMatches(desc, IT_SUPPORT_KEYWORDS),
        WEB: countMatches(title, WEB_KEYWORDS) * 3 + countMatches(desc, WEB_KEYWORDS),
        NON_IT: countMatches(title, NON_IT_KEYWORDS) * 3 + countMatches(desc, NON_IT_KEYWORDS),
    };

    const entries = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    const [topGroup, topScore] = entries[0];

    if (topScore < 2) {
        return { category: 'UNKNOWN', subCategory: 'OTHER', score: topScore, source: 'rules' };
    }

    if (topGroup === 'IT_SUPPORT' || topGroup === 'WEB') {
        return { category: 'IT', subCategory: topGroup, score: topScore, source: 'rules' };
    }

    const subCategory = ['WAREHOUSE', 'DATA_ENTRY', 'ECOM_OPS'].includes(topGroup) ? topGroup : 'NON_IT';
    return { category: 'NON_IT', subCategory, score: topScore, source: 'rules' };
}

/**
 * Classify a job using rules first, cached LLM fallback only for UNKNOWN titles.
 */
async function classifyJob(job, options = {}) {
    const ruleResult = classifyJobByRules(job);
    if (ruleResult.category !== 'UNKNOWN') {
        return ruleResult;
    }

    const titleKey = (job?.title || '').toLowerCase().trim();
    if (!titleKey) return ruleResult;

    if (titleClassificationCache.has(titleKey)) {
        return { ...titleClassificationCache.get(titleKey), source: 'cache' };
    }

    if (options.useLlm === false) {
        return ruleResult;
    }

    try {
        const prompt = `Classify this UAE job into:
- category: "IT" or "NON_IT"
- subCategory: "IT_SUPPORT" (IT support/helpdesk/desktop/network), "WEB" (web/frontend/backend/fullstack/software dev), "WAREHOUSE" (warehouse/storekeeper/picker/packer/forklift), "DATA_ENTRY" (data entry/back office/encoder), "ECOM_OPS" (ecommerce/marketplace operations/catalog), "NON_IT" (sales/BD/customer service/admin/procurement/export), or "OTHER".
Title: "${job.title}"
Snippet: "${(job.description || '').slice(0, 400)}"
Return strict JSON: {"category":"IT"|"NON_IT","subCategory":"IT_SUPPORT"|"WEB"|"WAREHOUSE"|"DATA_ENTRY"|"ECOM_OPS"|"NON_IT"|"OTHER"}`;

        const res = await generateJSON(prompt, null, { temperature: 0, ...options });
        const category = res?.category === 'IT' || res?.category === 'NON_IT' ? res.category : 'UNKNOWN';
        const validSubs = ['IT_SUPPORT', 'WEB', 'WAREHOUSE', 'DATA_ENTRY', 'ECOM_OPS', 'NON_IT', 'OTHER'];
        const subCategory = validSubs.includes(res?.subCategory)
            ? res.subCategory
            : (category === 'NON_IT' ? 'NON_IT' : 'OTHER');
        const finalRes = { category, subCategory, score: 1, source: 'llm' };
        titleClassificationCache.set(titleKey, finalRes);
        return finalRes;
    } catch {
        return ruleResult;
    }
}

/**
 * Deterministic fresher-fit classification:
 * FRESHER_FRIENDLY | JUNIOR | EXPERIENCED
 */
function classifyFresherFitByRules(job) {
    const title = (job?.title || '').toLowerCase();
    const text = `${title}\n${(job?.description || '').slice(0, 2000).toLowerCase()}`;

    const expMin = typeof job?.experienceMin === 'number' ? job.experienceMin : null;
    const expMax = typeof job?.experienceMax === 'number' ? job.experienceMax : null;

    // Strong negative signals -> EXPERIENCED
    if (/\b(senior|sr\.?|lead|principal|architect|manager|head of|director|vp|chief)\b/i.test(title)) {
        return { fitLevel: 'EXPERIENCED', unclear: false, source: 'rules' };
    }
    if (expMin !== null && expMin >= 3) {
        return { fitLevel: 'EXPERIENCED', unclear: false, source: 'rules' };
    }
    if (/\b([3-9]|1\d)\s*\+?\s*(?:years?|yrs?)(?:\s+of)?\s+(?:experience|exp)\b/i.test(text) && !/\b(0|1|2)\s*(?:-|to)\s*[12]\s*(?:years?|yrs?)\b/i.test(text)) {
        return { fitLevel: 'EXPERIENCED', unclear: false, source: 'rules' };
    }

    // Positive fresher signals -> FRESHER_FRIENDLY
    if (/\b(fresher|freshers|fresh graduate|graduate|trainee|intern|internship|entry[\s-]?level|no experience required|freshers may also apply|0\s*(?:-|to|–)\s*[12]\s*(?:years?|yrs?))\b/i.test(text)) {
        return { fitLevel: 'FRESHER_FRIENDLY', unclear: false, source: 'rules' };
    }
    if (expMin === 0 || (expMin !== null && expMin <= 1 && (expMax === null || expMax <= 2))) {
        return { fitLevel: 'FRESHER_FRIENDLY', unclear: false, source: 'rules' };
    }

    // Junior signals -> JUNIOR
    if (/\b(junior|jr\.?|associate)\b/i.test(title) || /\b(1\s*(?:-|to|–)\s*2\s*(?:years?|yrs?)|up to 2\s*(?:years?|yrs?)|min\.?\s*1\s*year|min\.?\s*2\s*years?)\b/i.test(text)) {
        return { fitLevel: 'JUNIOR', unclear: false, source: 'rules' };
    }
    if (expMin !== null && expMin <= 2) {
        return { fitLevel: 'JUNIOR', unclear: false, source: 'rules' };
    }

    return { fitLevel: 'JUNIOR', unclear: true, source: 'rules' };
}

async function classifyFresherFit(job, options = {}) {
    const ruleRes = classifyFresherFitByRules(job);
    if (!ruleRes.unclear || options.useLlm === false) {
        return { fitLevel: ruleRes.fitLevel, source: ruleRes.source };
    }

    const titleKey = (job?.title || '').toLowerCase().trim();
    if (titleKey && fitLevelCache.has(titleKey)) {
        return { fitLevel: fitLevelCache.get(titleKey), source: 'cache' };
    }

    try {
        const prompt = `Determine experience fit for a 0-2 year fresher in UAE:
Return "FRESHER_FRIENDLY" (0-1 yr / no exp / graduate / trainee), "JUNIOR" (1-2 yrs), or "EXPERIENCED" (3+ yrs / senior / managerial).
Title: "${job.title}"
Snippet: "${(job.description || '').slice(0, 600)}"
Return strict JSON: {"fitLevel":"FRESHER_FRIENDLY"|"JUNIOR"|"EXPERIENCED"}`;

        const res = await generateJSON(prompt, null, { temperature: 0, ...options });
        const valid = ['FRESHER_FRIENDLY', 'JUNIOR', 'EXPERIENCED'];
        const fitLevel = valid.includes(res?.fitLevel) ? res.fitLevel : 'JUNIOR';
        if (titleKey) fitLevelCache.set(titleKey, fitLevel);
        return { fitLevel, source: 'llm' };
    } catch {
        return { fitLevel: ruleRes.fitLevel, source: 'rules' };
    }
}

module.exports = {
    IT_SUPPORT_KEYWORDS,
    WEB_KEYWORDS,
    NON_IT_KEYWORDS,
    WAREHOUSE_KEYWORDS,
    DATA_ENTRY_KEYWORDS,
    ECOM_OPS_KEYWORDS,
    classifyJobByRules,
    classifyJob,
    classifyFresherFitByRules,
    classifyFresherFit,
    titleClassificationCache,
    fitLevelCache,
};
