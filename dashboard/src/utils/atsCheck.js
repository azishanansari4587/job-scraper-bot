// Plain checks a visitor can act on. Not a promise about any specific employer's ATS.
const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;

export function atsCheck(d) {
    const skills = String(d.skills || '').split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
    const checks = [
        { id: 'contact', label: 'Contact details', ok: Boolean(d.email && d.phone), tip: 'Add both an email and a phone number so employers can reach you.' },
        { id: 'title', label: 'Job title', ok: words(d.title) > 0, tip: 'Write the job title you want, for example "Warehouse Assistant". Use the same words as the job post.' },
        { id: 'summary', label: 'Short summary', ok: words(d.summary) >= 15 && words(d.summary) <= 70, tip: 'Write a short summary of 2-3 lines (15-70 words) about you and the work you want.' },
        { id: 'skills', label: 'Skills list', ok: skills.length >= 5, tip: 'List at least 5 skills, separated by commas. Copy the skill words used in the job post.' },
        { id: 'work', label: 'Experience or education', ok: words(d.experience) >= 8 || words(d.education) >= 3, tip: 'Add your work experience. No experience? Add your education, training or any helper work.' },
        { id: 'dates', label: 'Years and dates', ok: /\b(19|20)\d{2}\b/.test(`${d.experience} ${d.education}`), tip: 'Add years (for example 2022-2024) to your work or education so the timeline is clear.' },
    ];
    const passed = checks.filter((c) => c.ok).length;
    return { checks, score: Math.round((passed / checks.length) * 100) };
}
