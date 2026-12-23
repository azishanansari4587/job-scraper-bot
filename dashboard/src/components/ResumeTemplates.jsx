import React from 'react';

/**
 * 4 ATS-Friendly Resume Templates
 * Each template is a React component that takes user data and renders a resume preview.
 * All use standard semantic HTML (h1, h2, p, ul, li) for ATS compatibility.
 */

// ─────────────────────────────────────────────
// TEMPLATE 1: Classic Professional
// Clean single-column, standard header, clear sections
// ─────────────────────────────────────────────
export function ClassicProfessional({ data }) {
    return (
        <div className="resume-tpl tpl-classic">
            {/* Header */}
            <div className="tpl-header">
                <h1>{data.name || 'Your Name'}</h1>
                <p className="tpl-title">{data.title || 'Job Title'}</p>
                <div className="tpl-contact-row">
                    {data.email && <span>📧 {data.email}</span>}
                    {data.phone && <span>📱 {data.phone}</span>}
                    {data.location && <span>📍 {data.location}</span>}
                </div>
                <div className="tpl-contact-row">
                    {data.linkedin && <span>🔗 {data.linkedin}</span>}
                    {data.github && <span>💻 {data.github}</span>}
                </div>
            </div>

            {/* Summary */}
            {data.summary && (
                <div className="tpl-section">
                    <h2>Professional Summary</h2>
                    <div className="tpl-divider"></div>
                    <p>{data.summary}</p>
                </div>
            )}

            {/* Experience */}
            {data.experience && (
                <div className="tpl-section">
                    <h2>Work Experience</h2>
                    <div className="tpl-divider"></div>
                    <div className="tpl-content-block">{data.experience.split('\n').map((line, i) => (
                        <p key={i}>{line}</p>
                    ))}</div>
                </div>
            )}

            {/* Education */}
            {data.education && (
                <div className="tpl-section">
                    <h2>Education</h2>
                    <div className="tpl-divider"></div>
                    <div className="tpl-content-block">{data.education.split('\n').map((line, i) => (
                        <p key={i}>{line}</p>
                    ))}</div>
                </div>
            )}

            {/* Skills */}
            {data.skills && (
                <div className="tpl-section">
                    <h2>Skills</h2>
                    <div className="tpl-divider"></div>
                    <div className="tpl-skills-list">
                        {data.skills.split(',').map((skill, i) => (
                            <span key={i} className="tpl-skill-tag">{skill.trim()}</span>
                        ))}
                    </div>
                </div>
            )}

            {/* Projects */}
            {data.projects && (
                <div className="tpl-section">
                    <h2>Projects</h2>
                    <div className="tpl-divider"></div>
                    <div className="tpl-content-block">{data.projects.split('\n').map((line, i) => (
                        <p key={i}>{line}</p>
                    ))}</div>
                </div>
            )}

            {/* Certifications */}
            {data.certifications && (
                <div className="tpl-section">
                    <h2>Certifications</h2>
                    <div className="tpl-divider"></div>
                    <div className="tpl-content-block">{data.certifications.split('\n').map((line, i) => (
                        <p key={i}>{line}</p>
                    ))}</div>
                </div>
            )}

            {/* Languages */}
            {data.languages && (
                <div className="tpl-section">
                    <h2>Languages</h2>
                    <div className="tpl-divider"></div>
                    <p>{data.languages}</p>
                </div>
            )}
        </div>
    );
}

// ─────────────────────────────────────────────
// TEMPLATE 2: Modern Minimal
// Two-column sidebar layout with accent colors
// ─────────────────────────────────────────────
export function ModernMinimal({ data }) {
    return (
        <div className="resume-tpl tpl-modern">
            <div className="tpl-modern-layout">
                {/* Sidebar */}
                <aside className="tpl-sidebar">
                    <div className="tpl-avatar-placeholder">
                        {(data.name || 'U').charAt(0).toUpperCase()}
                    </div>
                    <h1>{data.name || 'Your Name'}</h1>
                    <p className="tpl-title">{data.title || 'Job Title'}</p>

                    <div className="tpl-sidebar-section">
                        <h3>Contact</h3>
                        {data.email && <p>📧 {data.email}</p>}
                        {data.phone && <p>📱 {data.phone}</p>}
                        {data.location && <p>📍 {data.location}</p>}
                        {data.linkedin && <p>🔗 {data.linkedin}</p>}
                        {data.github && <p>💻 {data.github}</p>}
                    </div>

                    {data.skills && (
                        <div className="tpl-sidebar-section">
                            <h3>Skills</h3>
                            <div className="tpl-skills-bars">
                                {data.skills.split(',').slice(0, 8).map((skill, i) => (
                                    <div key={i} className="tpl-skill-bar-item">
                                        <span>{skill.trim()}</span>
                                        <div className="tpl-skill-bar">
                                            <div className="tpl-skill-bar-fill" style={{ width: `${85 - (i * 5)}%` }}></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {data.languages && (
                        <div className="tpl-sidebar-section">
                            <h3>Languages</h3>
                            {data.languages.split(',').map((lang, i) => (
                                <p key={i}>• {lang.trim()}</p>
                            ))}
                        </div>
                    )}
                </aside>

                {/* Main Content */}
                <main className="tpl-main">
                    {data.summary && (
                        <div className="tpl-section">
                            <h2>About Me</h2>
                            <p>{data.summary}</p>
                        </div>
                    )}

                    {data.experience && (
                        <div className="tpl-section">
                            <h2>Experience</h2>
                            <div className="tpl-content-block">{data.experience.split('\n').map((line, i) => (
                                <p key={i}>{line}</p>
                            ))}</div>
                        </div>
                    )}

                    {data.education && (
                        <div className="tpl-section">
                            <h2>Education</h2>
                            <div className="tpl-content-block">{data.education.split('\n').map((line, i) => (
                                <p key={i}>{line}</p>
                            ))}</div>
                        </div>
                    )}

                    {data.projects && (
                        <div className="tpl-section">
                            <h2>Projects</h2>
                            <div className="tpl-content-block">{data.projects.split('\n').map((line, i) => (
                                <p key={i}>{line}</p>
                            ))}</div>
                        </div>
                    )}

                    {data.certifications && (
                        <div className="tpl-section">
                            <h2>Certifications</h2>
                            <div className="tpl-content-block">{data.certifications.split('\n').map((line, i) => (
                                <p key={i}>{line}</p>
                            ))}</div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────
// TEMPLATE 3: Executive Bold
// Strong header, bold typography, structured blocks
// ─────────────────────────────────────────────
export function ExecutiveBold({ data }) {
    return (
        <div className="resume-tpl tpl-executive">
            {/* Bold Header */}
            <div className="tpl-exec-header">
                <h1>{data.name || 'YOUR NAME'}</h1>
                <div className="tpl-exec-line"></div>
                <p className="tpl-title">{data.title || 'PROFESSIONAL TITLE'}</p>
                <div className="tpl-exec-contact">
                    {data.email && <span>{data.email}</span>}
                    {data.phone && <><span className="tpl-exec-sep">|</span><span>{data.phone}</span></>}
                    {data.location && <><span className="tpl-exec-sep">|</span><span>{data.location}</span></>}
                    {data.linkedin && <><span className="tpl-exec-sep">|</span><span>{data.linkedin}</span></>}
                    {data.github && <><span className="tpl-exec-sep">|</span><span>{data.github}</span></>}
                </div>
            </div>

            {/* Summary */}
            {data.summary && (
                <div className="tpl-exec-section">
                    <h2>EXECUTIVE SUMMARY</h2>
                    <p>{data.summary}</p>
                </div>
            )}

            {/* Skills */}
            {data.skills && (
                <div className="tpl-exec-section">
                    <h2>CORE COMPETENCIES</h2>
                    <div className="tpl-exec-skills-grid">
                        {data.skills.split(',').map((skill, i) => (
                            <span key={i} className="tpl-exec-skill">✦ {skill.trim()}</span>
                        ))}
                    </div>
                </div>
            )}

            {/* Experience */}
            {data.experience && (
                <div className="tpl-exec-section">
                    <h2>PROFESSIONAL EXPERIENCE</h2>
                    <div className="tpl-content-block">{data.experience.split('\n').map((line, i) => (
                        <p key={i}>{line}</p>
                    ))}</div>
                </div>
            )}

            {/* Education */}
            {data.education && (
                <div className="tpl-exec-section">
                    <h2>EDUCATION</h2>
                    <div className="tpl-content-block">{data.education.split('\n').map((line, i) => (
                        <p key={i}>{line}</p>
                    ))}</div>
                </div>
            )}

            {/* Projects */}
            {data.projects && (
                <div className="tpl-exec-section">
                    <h2>KEY PROJECTS</h2>
                    <div className="tpl-content-block">{data.projects.split('\n').map((line, i) => (
                        <p key={i}>{line}</p>
                    ))}</div>
                </div>
            )}

            {/* Certifications */}
            {data.certifications && (
                <div className="tpl-exec-section">
                    <h2>CERTIFICATIONS & AWARDS</h2>
                    <div className="tpl-content-block">{data.certifications.split('\n').map((line, i) => (
                        <p key={i}>{line}</p>
                    ))}</div>
                </div>
            )}

            {/* Languages */}
            {data.languages && (
                <div className="tpl-exec-section">
                    <h2>LANGUAGES</h2>
                    <p>{data.languages}</p>
                </div>
            )}
        </div>
    );
}

// ─────────────────────────────────────────────
// TEMPLATE 4: Tech Clean
// Developer-focused, monospace headings, skills grid
// ─────────────────────────────────────────────
export function TechClean({ data }) {
    return (
        <div className="resume-tpl tpl-tech">
            {/* Header */}
            <div className="tpl-tech-header">
                <div className="tpl-tech-name-block">
                    <span className="tpl-tech-bracket">{'{'}</span>
                    <h1>{data.name || 'Your Name'}</h1>
                    <span className="tpl-tech-bracket">{'}'}</span>
                </div>
                <p className="tpl-title">{data.title || 'Software Developer'}</p>
                <div className="tpl-tech-links">
                    {data.email && <span>{data.email}</span>}
                    {data.phone && <span>{data.phone}</span>}
                    {data.location && <span>{data.location}</span>}
                    {data.linkedin && <span>{data.linkedin}</span>}
                    {data.github && <span>{data.github}</span>}
                </div>
            </div>

            {/* Summary */}
            {data.summary && (
                <div className="tpl-tech-section">
                    <h2><span className="tpl-tech-hash"># </span>Summary</h2>
                    <p>{data.summary}</p>
                </div>
            )}

            {/* Skills */}
            {data.skills && (
                <div className="tpl-tech-section">
                    <h2><span className="tpl-tech-hash"># </span>Tech Stack</h2>
                    <div className="tpl-tech-skills">
                        {data.skills.split(',').map((skill, i) => (
                            <span key={i} className="tpl-tech-badge">{skill.trim()}</span>
                        ))}
                    </div>
                </div>
            )}

            {/* Experience */}
            {data.experience && (
                <div className="tpl-tech-section">
                    <h2><span className="tpl-tech-hash"># </span>Experience</h2>
                    <div className="tpl-content-block">{data.experience.split('\n').map((line, i) => (
                        <p key={i}>{line}</p>
                    ))}</div>
                </div>
            )}

            {/* Projects */}
            {data.projects && (
                <div className="tpl-tech-section">
                    <h2><span className="tpl-tech-hash"># </span>Projects</h2>
                    <div className="tpl-content-block">{data.projects.split('\n').map((line, i) => (
                        <p key={i}>{line}</p>
                    ))}</div>
                </div>
            )}

            {/* Education */}
            {data.education && (
                <div className="tpl-tech-section">
                    <h2><span className="tpl-tech-hash"># </span>Education</h2>
                    <div className="tpl-content-block">{data.education.split('\n').map((line, i) => (
                        <p key={i}>{line}</p>
                    ))}</div>
                </div>
            )}

            {/* Certifications */}
            {data.certifications && (
                <div className="tpl-tech-section">
                    <h2><span className="tpl-tech-hash"># </span>Certifications</h2>
                    <div className="tpl-content-block">{data.certifications.split('\n').map((line, i) => (
                        <p key={i}>{line}</p>
                    ))}</div>
                </div>
            )}

            {/* Languages */}
            {data.languages && (
                <div className="tpl-tech-section">
                    <h2><span className="tpl-tech-hash"># </span>Languages</h2>
                    <p>{data.languages}</p>
                </div>
            )}
        </div>
    );
}

// ─── Template Metadata for Selection Grid ───
export const TEMPLATES = [
    {
        id: 'classic',
        name: 'Classic Professional',
        description: 'Clean single-column layout with clear sections. Best for traditional industries.',
        icon: '📄',
        color: '#3b82f6',
        atsSafe: true,
        Component: ClassicProfessional,
    },
    {
        id: 'modern',
        name: 'Modern Minimal',
        description: 'Two-column sidebar layout with accent colors. Great for creative roles.',
        icon: '✨',
        color: '#8b5cf6',
        atsSafe: false,
        Component: ModernMinimal,
    },
    {
        id: 'executive',
        name: 'Executive Bold',
        description: 'Strong header, bold typography. Perfect for senior/leadership positions.',
        icon: '👔',
        color: '#0891b2',
        atsSafe: false,
        Component: ExecutiveBold,
    },
    {
        id: 'tech',
        name: 'Tech Clean',
        description: 'Developer-focused with monospace headings & skills grid. Ideal for tech roles.',
        icon: '💻',
        color: '#10b981',
        atsSafe: false,
        Component: TechClean,
    },
];
