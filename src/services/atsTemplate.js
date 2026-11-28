function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * Render a fixed, single-page, ATS-safe fresher resume from structured JSON.
 * Order: Summary -> Education -> Skills -> Projects -> Experience/Freelance -> Certifications (+ Languages).
 * Every field is HTML-escaped.
 */
function renderAtsHtml(profile, resumeJson) {
    const name = escapeHtml(profile?.name || 'Candidate');
    const title = escapeHtml(profile?.title || '');
    const contactParts = [
        profile?.email,
        profile?.phone,
        profile?.location,
        profile?.visaStatus ? `Visa: ${profile.visaStatus}` : null,
        profile?.linkedinUrl,
        profile?.portfolioUrl,
    ]
        .filter((v) => v && String(v).trim())
        .map((v) => escapeHtml(String(v).trim()));

    const summary = escapeHtml(resumeJson?.summary || '');
    const skills = Array.isArray(resumeJson?.skills)
        ? resumeJson.skills.filter(Boolean).map((s) => escapeHtml(s)).join(' • ')
        : '';

    const educationHtml = (Array.isArray(resumeJson?.education) ? resumeJson.education : [])
        .map((edu) => {
            const degree = escapeHtml(edu?.degree || '');
            const inst = escapeHtml(edu?.institution || '');
            const dates = escapeHtml(edu?.dates || '');
            const line = [degree, inst, dates].filter(Boolean).join(' — ');
            return line ? `<p class="edu-line">${line}</p>` : '';
        })
        .join('');

    const projectsHtml = (Array.isArray(resumeJson?.projects) ? resumeJson.projects : [])
        .map((proj) => {
            const pname = escapeHtml(proj?.name || '');
            const tech = escapeHtml(proj?.tech || '');
            const bullets = (Array.isArray(proj?.bullets) ? proj.bullets : [])
                .filter(Boolean)
                .map((b) => `<li>${escapeHtml(b)}</li>`)
                .join('');
            if (!pname && !bullets) return '';
            return `
                <div class="entry">
                    <div class="entry-title">${pname}${tech ? ` (${tech})` : ''}</div>
                    ${bullets ? `<ul>${bullets}</ul>` : ''}
                </div>
            `;
        })
        .join('');

    const experienceHtml = (Array.isArray(resumeJson?.experience) ? resumeJson.experience : [])
        .map((exp) => {
            const role = escapeHtml(exp?.title || '');
            const company = escapeHtml(exp?.company || '');
            const loc = escapeHtml(exp?.location || '');
            const dates = escapeHtml(exp?.dates || '');
            const meta = [company, loc, dates].filter(Boolean).join(' | ');
            const bullets = (Array.isArray(exp?.bullets) ? exp.bullets : [])
                .filter(Boolean)
                .map((b) => `<li>${escapeHtml(b)}</li>`)
                .join('');
            return `
                <div class="entry">
                    <div class="entry-title">${role}</div>
                    ${meta ? `<div class="entry-meta">${meta}</div>` : ''}
                    ${bullets ? `<ul>${bullets}</ul>` : ''}
                </div>
            `;
        })
        .join('');

    const certsList = Array.isArray(resumeJson?.certifications) ? resumeJson.certifications : [];
    const certsHtml = certsList
        .filter(Boolean)
        .map((c) => `<li>${escapeHtml(c)}</li>`)
        .join('');

    const languages = escapeHtml(resumeJson?.languages || profile?.languages || '');

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: Arial, Helvetica, sans-serif; color: #111827; font-size: 10pt; line-height: 1.35; max-width: 760px; margin: 0 auto; padding: 18px 24px; }
  h1 { font-size: 17pt; margin: 0 0 3px 0; text-transform: uppercase; letter-spacing: 0.4px; }
  .headline { font-size: 10.5pt; color: #374151; font-weight: 600; margin-bottom: 3px; }
  .contact { font-size: 9pt; color: #4b5563; margin-bottom: 10px; }
  h2 { font-size: 10.5pt; text-transform: uppercase; border-bottom: 1px solid #9ca3af; padding-bottom: 2px; margin: 11px 0 6px 0; letter-spacing: 0.5px; }
  p { margin: 0 0 6px 0; }
  .entry { margin-bottom: 8px; }
  .entry-title { font-weight: 700; font-size: 10pt; }
  .entry-meta { font-size: 9pt; color: #4b5563; margin-bottom: 3px; }
  ul { margin: 3px 0 5px 16px; padding: 0; }
  li { margin-bottom: 2px; }
  .edu-line { margin-bottom: 3px; }
</style>
</head>
<body>
  <header>
    <h1>${name}</h1>
    ${title ? `<div class="headline">${title}</div>` : ''}
    <div class="contact">${contactParts.join(' | ')}</div>
  </header>
  ${summary ? `<section><h2>Summary</h2><p>${summary}</p></section>` : ''}
  ${educationHtml ? `<section><h2>Education</h2>${educationHtml}</section>` : ''}
  ${skills ? `<section><h2>Skills</h2><p>${skills}</p></section>` : ''}
  ${projectsHtml ? `<section><h2>Projects</h2>${projectsHtml}</section>` : ''}
  ${experienceHtml ? `<section><h2>Experience / Freelance</h2>${experienceHtml}</section>` : ''}
  ${certsHtml ? `<section><h2>Certifications</h2><ul>${certsHtml}</ul></section>` : ''}
  ${languages ? `<section><h2>Languages</h2><p>${languages}</p></section>` : ''}
</body>
</html>`;
}

module.exports = {
    escapeHtml,
    renderAtsHtml,
};
