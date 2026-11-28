const { extractEmailsFromText, normalizeLocation, parsePostedDate } = require('../utils/normalizers');

function decodeHtmlEntities(str) {
    if (!str) return '';
    return String(str)
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/&#x27;/gi, "'")
        .replace(/&ndash;|&mdash;/gi, '-')
        .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(parseInt(num, 10)));
}

function stripHtmlToText(html) {
    if (!html) return '';
    const withBreaks = String(html)
        .replace(/<\s*(br|\/p|\/div|\/li|\/h[1-6]|\/tr)\b[^>]*>/gi, '\n')
        .replace(/<li\b[^>]*>/gi, '• ')
        .replace(/<[^>]+>/g, ' ');
    return decodeHtmlEntities(withBreaks)
        .replace(/[ \t]+/g, ' ')
        .replace(/\n\s*\n+/g, '\n')
        .trim();
}

function extractJsonLdObjects(html) {
    if (!html) return [];
    const results = [];
    const regex = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
    let match;
    while ((match = regex.exec(html)) !== null) {
        try {
            const parsed = JSON.parse(match[1].trim());
            const items = Array.isArray(parsed) ? parsed : [parsed];
            for (const item of items) {
                if (item && Array.isArray(item['@graph'])) {
                    results.push(...item['@graph']);
                } else if (item) {
                    results.push(item);
                }
            }
        } catch {
            // Ignore malformed JSON-LD blocks
        }
    }
    return results;
}

function extractNextData(html) {
    if (!html) return null;
    const match = html.match(/<script[^>]+id=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i);
    if (!match) return null;
    try {
        return JSON.parse(match[1].trim());
    } catch {
        return null;
    }
}

function toAbsoluteUrl(href, baseUrl) {
    if (!href) return null;
    const cleaned = decodeHtmlEntities(String(href).trim());
    if (/^https?:\/\//i.test(cleaned)) return cleaned;
    if (cleaned.startsWith('//')) return `https:${cleaned}`;
    try {
        return new URL(cleaned, baseUrl).toString();
    } catch {
        return cleaned;
    }
}

function parseItemListJsonLd(html, baseUrl) {
    const objs = extractJsonLdObjects(html);
    const listObj = objs.find((o) => o && o['@type'] === 'ItemList' && Array.isArray(o.itemListElement));
    if (!listObj) return [];
    const items = [];
    for (const el of listObj.itemListElement) {
        const rawUrl = el?.url || el?.item?.url || el?.item?.['@id'];
        const url = toAbsoluteUrl(rawUrl, baseUrl);
        if (!url) continue;
        items.push({
            title: decodeHtmlEntities((el?.name || el?.item?.name || '').trim()) || null,
            link: url,
        });
    }
    return items;
}

function formatJsonLdLocation(jobLocation) {
    if (!jobLocation) return null;
    const locs = Array.isArray(jobLocation) ? jobLocation : [jobLocation];
    for (const loc of locs) {
        const addr = loc?.address || loc;
        if (typeof addr === 'string' && addr.trim()) return addr.trim();
        if (addr && typeof addr === 'object') {
            const parts = [addr.addressLocality, addr.addressRegion, addr.addressCountry]
                .map((p) => (typeof p === 'object' ? p?.name : p))
                .filter(Boolean);
            if (parts.length > 0) return parts.join(', ');
        }
    }
    return null;
}

function formatJsonLdSalary(baseSalary) {
    if (!baseSalary) return null;
    if (typeof baseSalary === 'string') return baseSalary;
    const currency = baseSalary.currency || 'AED';
    const val = baseSalary.value || baseSalary;
    if (typeof val === 'number') return `${currency} ${val}`;
    if (val && typeof val === 'object') {
        const min = val.minValue ?? val.value;
        const max = val.maxValue;
        const unit = val.unitText ? ` / ${val.unitText.toLowerCase()}` : '';
        if (min !== undefined && max !== undefined && min !== max) {
            return `${currency} ${min} - ${max}${unit}`;
        }
        if (min !== undefined) return `${currency} ${min}${unit}`;
        if (max !== undefined) return `${currency} ${max}${unit}`;
    }
    return null;
}

function parseJobPostingJsonLd(html, baseUrl) {
    const objs = extractJsonLdObjects(html);
    const jp = objs.find((o) => o && (o['@type'] === 'JobPosting' || (Array.isArray(o['@type']) && o['@type'].includes('JobPosting'))));
    if (!jp) return null;

    const description = stripHtmlToText(jp.description || '');
    const expMonths = jp.experienceRequirements?.monthsOfExperience;
    let experienceLevel = null;
    if (typeof expMonths === 'number' && expMonths >= 0) {
        experienceLevel = `${Math.round((expMonths / 12) * 10) / 10} years`;
    } else if (typeof jp.experienceRequirements === 'string') {
        experienceLevel = jp.experienceRequirements;
    }

    const empType = Array.isArray(jp.employmentType) ? jp.employmentType[0] : jp.employmentType;
    const emails = extractEmailsFromText(description);

    return {
        title: decodeHtmlEntities((jp.title || '').trim()) || null,
        company: decodeHtmlEntities((jp.hiringOrganization?.name || '').trim()) || null,
        location: decodeHtmlEntities(formatJsonLdLocation(jp.jobLocation) || '') || null,
        description: description || null,
        salary: formatJsonLdSalary(jp.baseSalary),
        employmentType: empType ? String(empType).trim() : null,
        experienceLevel,
        postedAt: jp.datePosted || null,
        applyUrl: jp.url ? toAbsoluteUrl(jp.url, baseUrl) : baseUrl,
        contactEmail: emails[0] || null,
        visaInfo: extractVisaInfo(description),
    };
}

function extractVisaInfo(text) {
    if (!text) return null;
    const match = String(text).match(/[^.\n]*\b(employment visa|visa provided|visa sponsorship|own visa|visit visa|residence visa|freelance visa|relocation support)\b[^.\n]*/i);
    return match ? match[0].trim().slice(0, 250) : null;
}

function detectBlockFromContent({ status, title = '', html = '', bodyText = '', url = '' }) {
    if (status === 403 || status === 429 || status === 503) {
        if (/just a moment|cloudflare|cf-browser-verification|verify you are human/i.test(title + html)) {
            return `Blocked (${status} Cloudflare challenge)`;
        }
        return `Blocked (HTTP ${status})`;
    }
    if (status === 999 || /linkedin\.com\/authwall/i.test(url)) {
        return 'Blocked (authwall / status 999)';
    }
    const combined = `${title}\n${bodyText}\n${html.slice(0, 6000)}`;
    if (/_Incapsula_Resource|Incapsula incident ID/i.test(combined) || (html.length < 2500 && bodyText.trim().length < 50)) {
        return 'Blocked (Incapsula / empty bot wall)';
    }
    if (/just a moment\.\.\.|verify you are human|attention required! \| cloudflare/i.test(combined)) {
        return 'Blocked (Cloudflare challenge)';
    }
    if (/g-recaptcha|hcaptcha|turnstile|captcha-delivery/i.test(combined) && bodyText.trim().length < 500) {
        return 'Blocked (CAPTCHA challenge)';
    }
    return null;
}

function extractRegexField(html, regex) {
    const m = html.match(regex);
    return m ? stripHtmlToText(m[1]) : null;
}

function extractMailtoEmails(html) {
    if (!html) return [];
    const matches = [...String(html).matchAll(/mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi)].map(m => m[1]);
    return extractEmailsFromText(matches.join(' '));
}

function mergeDetailWithBase(base, detail, url) {
    const description = detail?.description || base?.description || null;
    const descEmails = extractEmailsFromText(description || '');
    const mailtoEmails = detail?.mailtoEmails || [];
    const contactEmail = detail?.contactEmail || mailtoEmails[0] || descEmails[0] || base?.contactEmail || base?.email || null;
    const applyUrl = detail?.applyUrl || base?.applyUrl || base?.link || url;
    const applyMethod = contactEmail ? 'email' : (applyUrl ? 'portal' : 'unknown');

    return {
        ...base,
        title: detail?.title || base?.title,
        company: detail?.company || base?.company || 'Unknown',
        location: detail?.location || base?.location || 'Dubai, UAE',
        link: base?.link || url,
        salary: detail?.salary || base?.salary || null,
        experienceLevel: detail?.experienceLevel || base?.experienceLevel || null,
        employmentType: detail?.employmentType || base?.employmentType || null,
        postedAt: detail?.postedAt || base?.postedAt || null,
        description,
        contactEmail,
        email: contactEmail,
        applyUrl,
        applyMethod,
        visaInfo: detail?.visaInfo || extractVisaInfo(description) || base?.visaInfo || null,
    };
}

// ─── PORTAL PARSERS (offline fixture-testable) ───

function parseBaytListing(html) {
    const listItems = parseItemListJsonLd(html, 'https://www.bayt.com');
    const metaById = new Map();
    // Bayt embeds job metadata JSON keyed by jb_id in script tags
    const cardRegex = /"jb_id":"(\d+)","jb_title":"([^"]+)","location":"([^"]*)"/g;
    let m;
    while ((m = cardRegex.exec(html)) !== null) {
        metaById.set(m[1], {
            title: decodeHtmlEntities(m[2]),
            location: stripHtmlToText(m[3].replace(/\\\//g, '/')) || 'UAE',
        });
    }

    if (listItems.length > 0) {
        return listItems.map((item) => {
            const idMatch = item.link.match(/-(\d+)\/?$/);
            const meta = idMatch ? metaById.get(idMatch[1]) : null;
            return {
                title: meta?.title || item.title || 'Bayt Job',
                company: null,
                location: meta?.location || 'UAE',
                link: item.link,
            };
        });
    }

    const links = [...html.matchAll(/href=["'](https:\/\/www\.bayt\.com\/en\/[^"']*\/jobs\/[^"']*-\d+\/?)["'][^>]*>([^<]+)<\/a>/gi)];
    const seen = new Set();
    const out = [];
    for (const l of links) {
        if (seen.has(l[1])) continue;
        seen.add(l[1]);
        out.push({ title: decodeHtmlEntities(l[2].trim()), company: null, location: 'UAE', link: l[1] });
    }
    return out;
}

function parseBaytDetail(html, url) {
    const jp = parseJobPostingJsonLd(html, url);
    const mailtoEmails = extractMailtoEmails(html);
    if (jp) return { ...jp, mailtoEmails };
    return {
        description: extractRegexField(html, /<div[^>]+class=["'][^"']*card-content[^"']*["'][^>]*>([\s\S]{80,8000}?)<\/div>/i),
        mailtoEmails,
    };
}

function parseGulfTalentListing(html, apiJson = null) {
    if (apiJson && Array.isArray(apiJson.positions)) {
        return apiJson.positions.map((p) => {
            const loc = p.location || [p.location_parts?.city_name, p.location_parts?.country_name].filter(Boolean).join(', ') || 'UAE';
            const rawUrl = p.url || (p.slug ? `https://www.gulftalent.com${p.slug.startsWith('/') ? '' : '/'}${p.slug}` : null);
            return {
                title: decodeHtmlEntities(p.title || ''),
                company: p.company?.name || p.company_name || null,
                location: loc,
                link: rawUrl,
                postedAt: p.posted_date || null,
            };
        }).filter((x) => x.title && x.link);
    }
    return parseItemListJsonLd(html, 'https://www.gulftalent.com').map((item) => ({
        title: item.title,
        company: null,
        location: 'UAE',
        link: item.link,
    }));
}

function parseGulfTalentDetail(html, url) {
    const jp = parseJobPostingJsonLd(html, url);
    const mailtoEmails = extractMailtoEmails(html);
    if (jp) return { ...jp, mailtoEmails };
    return {
        description: extractRegexField(html, /<div[^>]+class=["'][^"']*job-description[^"']*["'][^>]*>([\s\S]{80,10000}?)<\/div>/i),
        mailtoEmails,
    };
}

function parseNaukriGulfListing(html) {
    const listItems = parseItemListJsonLd(html, 'https://www.naukrigulf.com');
    return listItems.map((item) => {
        // Slug often encodes location & experience: ...-jobs-in-dubai-uae-in-company-5-to-10-years-...
        const locHint = item.link.match(/-jobs-in-([a-z-]+?)(?:-in-|-?\d+-to-\d+-years|-jid-)/i);
        const expHint = item.link.match(/(\d+-to-\d+-years)/i);
        return {
            title: item.title,
            company: null,
            location: locHint ? locHint[1].replace(/-/g, ' ').replace(/\buae\b/i, 'UAE') : 'UAE',
            experienceLevel: expHint ? expHint[1].replace(/-/g, ' ') : null,
            link: item.link,
        };
    });
}

function parseNaukriGulfDetail(html, url) {
    const jp = parseJobPostingJsonLd(html, url);
    const mailtoEmails = extractMailtoEmails(html);
    if (jp) return { ...jp, mailtoEmails };
    return {
        description: extractRegexField(html, /<div[^>]+class=["'][^"']*job-desc[^"']*["'][^>]*>([\s\S]{80,10000}?)<\/div>/i),
        mailtoEmails,
    };
}

function parseFounditListing(searchJson) {
    const items = searchJson?.jobSearchResponse?.data || searchJson?.data || [];
    return items.map((item) => {
        const jobId = item.jobId || item.id;
        const minSal = item.minimumSalary?.absoluteMonthlyValue || item.minimumSalary?.absoluteValue || 0;
        const maxSal = item.maximumSalary?.absoluteMonthlyValue || item.maximumSalary?.absoluteValue || 0;
        const cur = item.minimumSalary?.currency || item.maximumSalary?.currency || 'AED';
        let salary = null;
        if (minSal > 0 || maxSal > 0) {
            salary = minSal && maxSal && minSal !== maxSal ? `${cur} ${minSal} - ${maxSal}/month` : `${cur} ${maxSal || minSal}/month`;
        }
        const minExp = item.minimumExperience?.years;
        const maxExp = item.maximumExperience?.years;
        const experienceLevel = (minExp !== undefined && maxExp !== undefined) ? `${minExp} - ${maxExp} years` : null;

        return {
            jobId,
            title: item.title,
            company: item.companyName || item.company?.name || 'Unknown',
            location: item.locations || 'UAE',
            link: `https://www.founditgulf.com/job/${jobId}`,
            applyUrl: item.redirectUrl || `https://www.founditgulf.com/job/${jobId}`,
            salary,
            experienceLevel,
            employmentType: Array.isArray(item.employmentTypes) ? item.employmentTypes[0] : null,
            postedAt: item.updatedAt || null,
        };
    }).filter((x) => x.title && x.jobId);
}

function parseFounditDetail(detailJson, fallbackUrl) {
    const d = detailJson?.jobDetailResponse || detailJson?.activeJob || detailJson;
    if (!d) return {};
    const description = stripHtmlToText(d.description || d.jobDescription || '');
    const emails = extractEmailsFromText(description);
    const locObj = Array.isArray(d.locations) ? d.locations[0] : null;
    const location = locObj ? [locObj.city, locObj.country].filter(Boolean).join(', ') : (typeof d.locations === 'string' ? d.locations : null);

    return {
        title: d.title || null,
        company: d.company?.name || d.companyName || null,
        location,
        description: description || null,
        applyUrl: d.redirectUrl || fallbackUrl,
        contactEmail: d.recruiterEmail || emails[0] || null,
        visaInfo: extractVisaInfo(description),
    };
}

function parseAkhtabootListing(html) {
    const out = [];
    const seen = new Set();
    const blockRegex = /<a\b[^>]*class=["'][^"']*job-link[^"']*["'][^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>\s*<p[^>]*>[\s\S]*?<strong>([\s\S]*?)<\/strong>/gi;
    let m;
    while ((m = blockRegex.exec(html)) !== null) {
        const link = toAbsoluteUrl(m[1], 'https://www.akhtaboot.com');
        if (!link || seen.has(link)) continue;
        seen.add(link);
        const title = stripHtmlToText(m[2]);
        const companyLoc = stripHtmlToText(m[3]);
        const parts = companyLoc.split(/\s+-\s+/);
        out.push({
            title,
            company: parts[0]?.trim() || null,
            location: parts.slice(1).join(' - ').trim() || 'UAE',
            link,
        });
    }
    if (out.length === 0) {
        const linkRegex = /href=["'](\/en\/(?:uae|saudi-arabia|qatar|kuwait|oman|bahrain)\/jobs\/[^"']+\/\d+-[^"']+)["']/gi;
        while ((m = linkRegex.exec(html)) !== null) {
            const link = toAbsoluteUrl(m[1], 'https://www.akhtaboot.com');
            if (!seen.has(link)) {
                seen.add(link);
                const slugTitle = m[1].split('/').pop().replace(/^\d+-/, '').replace(/-at-.*$/, '').replace(/-/g, ' ');
                out.push({ title: slugTitle, company: null, location: 'UAE', link });
            }
        }
    }
    return out;
}

function parseAkhtabootDetail(html, url) {
    const jp = parseJobPostingJsonLd(html, url);
    const mailtoEmails = extractMailtoEmails(html);
    if (jp) return { ...jp, mailtoEmails };
    return {
        description: extractRegexField(html, /<div[^>]+class=["'][^"']*job-description[^"']*["'][^>]*>([\s\S]{80,10000}?)<\/div>/i),
        mailtoEmails,
    };
}

function parseLinkedInGuestListing(html) {
    const out = [];
    const seen = new Set();
    const cardRegex = /<div[^>]+class=["'][^"']*base-card[^"']*["'][^>]*>([\s\S]*?)<\/li>/gi;
    let m;
    while ((m = cardRegex.exec(html)) !== null) {
        const block = m[1];
        const linkMatch = block.match(/<a[^>]+class=["'][^"']*base-card__full-link[^"']*["'][^>]+href=["']([^"']+)["']/i);
        const titleMatch = block.match(/class=["'][^"']*base-search-card__title[^"']*["'][^>]*>([\s\S]*?)<\/h3>/i);
        const companyMatch = block.match(/class=["'][^"']*base-search-card__subtitle[^"']*["'][^>]*>([\s\S]*?)<\/h4>/i);
        const locMatch = block.match(/class=["'][^"']*job-search-card__location[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
        const timeMatch = block.match(/<time[^>]+datetime=["']([^"']+)["']/i);
        const urnMatch = m[0].match(/data-entity-urn=["']urn:li:jobPosting:(\d+)["']/i);

        const link = linkMatch ? decodeHtmlEntities(linkMatch[1].split('?')[0]) : null;
        const title = titleMatch ? stripHtmlToText(titleMatch[1]) : null;
        if (title && link && !seen.has(link)) {
            seen.add(link);
            out.push({
                jobId: urnMatch ? urnMatch[1] : null,
                title,
                company: companyMatch ? stripHtmlToText(companyMatch[1]) : null,
                location: locMatch ? stripHtmlToText(locMatch[1]) : 'UAE',
                postedAt: timeMatch ? timeMatch[1] : null,
                link,
            });
        }
    }
    return out;
}

function parseLinkedInGuestDetail(html, url) {
    const jp = parseJobPostingJsonLd(html, url);
    if (jp) return jp;
    const desc = extractRegexField(html, /<div[^>]+class=["'][^"']*(?:show-more-less-html__markup|description__text)[^"']*["'][^>]*>([\s\S]{50,15000}?)<\/div>/i);
    return {
        description: desc,
        mailtoEmails: extractMailtoEmails(html),
    };
}

function parseGlassdoorListing(html) {
    const listItems = parseItemListJsonLd(html, 'https://www.glassdoor.com');
    if (listItems.length > 0) {
        return listItems.map((item) => ({
            title: item.title,
            company: null,
            location: 'Dubai, UAE',
            link: item.link,
        }));
    }
    return [];
}

function parseGlassdoorDetail(html, url) {
    const jp = parseJobPostingJsonLd(html, url);
    if (jp) return jp;
    return {
        description: extractRegexField(html, /<div[^>]+class=["'][^"']*JobDetails_jobDescription[^"']*["'][^>]*>([\s\S]{80,15000}?)<\/div>/i),
        mailtoEmails: extractMailtoEmails(html),
    };
}

function parseIndeedListing(html) {
    const listItems = parseItemListJsonLd(html, 'https://ae.indeed.com');
    if (listItems.length > 0) {
        return listItems.map((i) => ({ title: i.title, company: null, location: 'UAE', link: i.link }));
    }
    return [];
}

function parseDubizzleListing(html) {
    const next = extractNextData(html);
    if (next) {
        const hits = next?.props?.pageProps?.hits || [];
        return hits.map((h) => ({
            title: h.title || h.name,
            company: h.company_name || null,
            location: h.location || 'Dubai, UAE',
            link: toAbsoluteUrl(h.absolute_url || h.url, 'https://dubai.dubizzle.com'),
        })).filter((x) => x.title && x.link);
    }
    return parseItemListJsonLd(html, 'https://dubai.dubizzle.com');
}

function parseLaimoonListing(html) {
    return parseItemListJsonLd(html, 'https://jobs.laimoon.com').map((i) => ({
        title: i.title,
        company: null,
        location: 'UAE',
        link: i.link,
    }));
}

function parseGulfJobFairListing(html) {
    const out = [];
    const seen = new Set();
    const liRegex = /<li[^>]+class=["'][^"']*job_listing[^"']*["'][^>]*>([\s\S]*?)<\/li>\s*<\/ul>|(<li[^>]+class=["'][^"']*job_listing[^"']*["'][^>]*>[\s\S]*?<\/a>\s*<\/li>)/gi;
    // Simpler reliable match for each WP Job Manager card anchor
    const cardRegex = /<li[^>]+class=["'][^"']*job_listing[^"']*["'][^>]*>\s*<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>\s*<\/li>/gi;
    let m;
    while ((m = cardRegex.exec(html)) !== null) {
        const link = toAbsoluteUrl(m[1], 'https://gulfjobfair.com');
        if (!link || seen.has(link)) continue;
        seen.add(link);
        const inner = m[2];
        const title = extractRegexField(inner, /<h3[^>]*>([\s\S]*?)<\/h3>/i);
        const location = extractRegexField(inner, /<li[^>]+class=["'][^"']*location[^"']*["'][^>]*>([\s\S]*?)<\/li>/i);
        const company = extractRegexField(inner, /<li[^>]+class=["'][^"']*company[^"']*["'][^>]*>([\s\S]*?)<\/li>/i);
        const empType = extractRegexField(inner, /<li[^>]+class=["'][^"']*job-type[^"']*["'][^>]*>([\s\S]*?)<\/li>/i);
        if (title) {
            out.push({
                title,
                company: company || null,
                location: location || 'UAE',
                employmentType: empType || null,
                link,
            });
        }
    }
    if (out.length === 0) {
        const linkRegex = /href=["'](https?:\/\/gulfjobfair\.com\/job\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
        while ((m = linkRegex.exec(html)) !== null) {
            const link = m[1];
            if (seen.has(link)) continue;
            seen.add(link);
            const title = stripHtmlToText(m[2]).split('\n')[0]?.trim();
            if (title && title.length > 3) {
                out.push({ title, company: null, location: 'UAE', link });
            }
        }
    }
    return out;
}

function parseGulfJobFairDetail(html, url) {
    const jp = parseJobPostingJsonLd(html, url);
    const mailtoEmails = extractMailtoEmails(html);
    if (jp) return { ...jp, mailtoEmails };
    return {
        description: extractRegexField(html, /<div[^>]+class=["'][^"']*job_description[^"']*["'][^>]*>([\s\S]{50,15000}?)<\/div>/i),
        mailtoEmails,
    };
}

module.exports = {
    stripHtmlToText,
    extractJsonLdObjects,
    extractNextData,
    parseItemListJsonLd,
    parseJobPostingJsonLd,
    extractVisaInfo,
    detectBlockFromContent,
    mergeDetailWithBase,
    parseBaytListing,
    parseBaytDetail,
    parseGulfTalentListing,
    parseGulfTalentDetail,
    parseNaukriGulfListing,
    parseNaukriGulfDetail,
    parseFounditListing,
    parseFounditDetail,
    parseAkhtabootListing,
    parseAkhtabootDetail,
    parseLinkedInGuestListing,
    parseLinkedInGuestDetail,
    parseGlassdoorListing,
    parseGlassdoorDetail,
    parseIndeedListing,
    parseDubizzleListing,
    parseLaimoonListing,
    parseGulfJobFairListing,
    parseGulfJobFairDetail,
};
