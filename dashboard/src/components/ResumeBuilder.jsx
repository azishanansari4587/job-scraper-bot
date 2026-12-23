import React, { useState, useEffect } from 'react';
import { TEMPLATES } from './ResumeTemplates';
import { fetchProfile } from '../services/api';
import { atsCheck } from '../utils/atsCheck';

/**
 * AI Resume Builder — Multi-Step Wizard
 * Step 1: Fill Data → Step 2: Select Template → Step 3: Preview Resume
 */
export default function ResumeBuilder({ showToast }) {
    const [step, setStep] = useState(1);
    const [selectedTemplate, setSelectedTemplate] = useState('classic'); // single-column, safest for ATS
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        name: '', email: '', phone: '', location: '',
        linkedin: '', github: '', title: '', summary: '',
        skills: '', experience: '', education: '',
        projects: '', certifications: '', languages: '',
    });

    // Load existing profile data as defaults
    useEffect(() => {
        const loadExistingData = async () => {
            try {
                const data = await fetchProfile();
                if (data && data.name) {
                    setFormData(prev => ({
                        ...prev,
                        name: data.name || '',
                        email: data.email || '',
                        phone: data.phone || '',
                        location: data.location || '',
                        title: data.title || '',
                        skills: data.skills || '',
                        experience: data.experience || '',
                        education: data.education || '',
                    }));
                }
            } catch (err) {
                console.log('No existing profile to load, starting fresh.');
            } finally {
                setLoading(false);
            }
        };
        loadExistingData();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const goToStep = (target) => {
        if (target === 2 && (!formData.name || !formData.email)) {
            showToast('❌ Please add your name and email first.');
            return;
        }
        if (target === 3 && !selectedTemplate) {
            showToast('❌ Please pick a template first.');
            return;
        }
        setStep(target);
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const ats = atsCheck(formData);
    const SelectedComponent = selectedTemplate ? TEMPLATES.find(t => t.id === selectedTemplate)?.Component : null;

    if (loading) return <div className="loading">Loading Resume Builder...</div>;

    return (
        <div className="resume-builder">
            {/* Step Indicator */}
            <div className="step-indicator">
                <div className={`step-item ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
                    <div className="step-circle">1</div>
                    <span>Your details</span>
                </div>
                <div className="step-line-connector"></div>
                <div className={`step-item ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}>
                    <div className="step-circle">2</div>
                    <span>Pick template</span>
                </div>
                <div className="step-line-connector"></div>
                <div className={`step-item ${step >= 3 ? 'active' : ''}`}>
                    <div className="step-circle">3</div>
                    <span>Check &amp; download</span>
                </div>
            </div>

            {/* ════════ STEP 1: Fill Data ════════ */}
            {step === 1 && (
                <div className="builder-step">
                    <div className="builder-step-header">
                        <h2>📝 Tell us about yourself</h2>
                        <p>Fill in what you can. Only name, email and job title are required. The more you add, the better your resume.</p>
                    </div>

                    <form className="builder-form" onSubmit={(e) => { e.preventDefault(); goToStep(2); }}>
                        {/* Personal Info */}
                        <div className="builder-section-label">👤 Personal Information</div>
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="rb-name">Full Name <span className="required">*</span></label>
                                <input id="rb-name" type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="Your full name" />
                            </div>
                            <div className="form-group">
                                <label htmlFor="rb-email">Email <span className="required">*</span></label>
                                <input id="rb-email" type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="you@example.com" />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="rb-phone">Phone Number</label>
                                <input id="rb-phone" type="text" name="phone" value={formData.phone} onChange={handleChange} placeholder="+971 50 123 4567" />
                            </div>
                            <div className="form-group">
                                <label htmlFor="rb-location">Location</label>
                                <input id="rb-location" type="text" name="location" value={formData.location} onChange={handleChange} placeholder="Dubai, UAE" />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="rb-linkedin">LinkedIn Profile</label>
                                <input id="rb-linkedin" type="text" name="linkedin" value={formData.linkedin} onChange={handleChange} placeholder="linkedin.com/in/yourprofile" />
                            </div>
                            <div className="form-group">
                                <label htmlFor="rb-github">GitHub Profile</label>
                                <input id="rb-github" type="text" name="github" value={formData.github} onChange={handleChange} placeholder="github.com/yourusername" />
                            </div>
                        </div>

                        {/* Professional Info */}
                        <div className="builder-section-label">💼 Professional Details</div>
                        <div className="form-group">
                            <label htmlFor="rb-title">Target Job Title <span className="required">*</span></label>
                            <input id="rb-title" type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Warehouse Assistant, Data Entry Operator" />
                        </div>

                        <div className="form-group">
                            <label htmlFor="rb-summary">Professional Summary</label>
                            <textarea id="rb-summary" name="summary" value={formData.summary} onChange={handleChange} rows="3" placeholder="A brief 2-3 line summary about yourself, your experience, and what you bring to the table..."></textarea>
                        </div>

                        <div className="form-group">
                            <label htmlFor="rb-skills">Skills <span className="hint">(separate with commas)</span></label>
                            <textarea id="rb-skills" name="skills" value={formData.skills} onChange={handleChange} rows="2" placeholder="JavaScript, React, Node.js, Python, MongoDB, AWS, Docker..."></textarea>
                        </div>

                        <div className="form-group">
                            <label htmlFor="rb-experience">Work Experience <span className="hint">(No experience? Write your education or training instead)</span></label>
                            <textarea id="rb-experience" name="experience" value={formData.experience} onChange={handleChange} rows="6" placeholder="Software Engineer at TechCorp (2022-Present)&#10;- Built scalable microservices using Node.js&#10;- Led a team of 5 developers&#10;&#10;Junior Developer at StartupXYZ (2020-2022)&#10;- Developed frontend using React"></textarea>
                        </div>

                        <div className="form-group">
                            <label htmlFor="rb-education">Education</label>
                            <textarea id="rb-education" name="education" value={formData.education} onChange={handleChange} rows="3" placeholder="B.Tech in Computer Science — XYZ University, 2020&#10;HSC — ABC College, 2016"></textarea>
                        </div>

                        <div className="form-group">
                            <label htmlFor="rb-projects">Projects</label>
                            <textarea id="rb-projects" name="projects" value={formData.projects} onChange={handleChange} rows="4" placeholder="Job Scraper Bot — AI-powered job scraping platform&#10;- Built with Node.js, React, Playwright&#10;- Scrapes 10+ job platforms automatically"></textarea>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="rb-certifications">Certifications</label>
                                <textarea id="rb-certifications" name="certifications" value={formData.certifications} onChange={handleChange} rows="2" placeholder="AWS Certified Developer&#10;Google Cloud Professional"></textarea>
                            </div>
                            <div className="form-group">
                                <label htmlFor="rb-languages">Languages</label>
                                <input id="rb-languages" type="text" name="languages" value={formData.languages} onChange={handleChange} placeholder="Hindi, English, Urdu" />
                            </div>
                        </div>

                        <div className="builder-actions">
                            <button type="submit" className="btn btn-primary btn-lg">
                                Next: Choose Template →
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ════════ STEP 2: Select Template ════════ */}
            {step === 2 && (
                <div className="builder-step">
                    <div className="builder-step-header">
                        <h2>🎨 Pick a template</h2>
                        <p>Not sure? Keep <strong>Classic Professional</strong>. It has one column, which is the safest for employer software (ATS).</p>
                    </div>

                    <div className="template-grid">
                        {TEMPLATES.map((tpl) => (
                            <div
                                key={tpl.id}
                                className={`template-card ${selectedTemplate === tpl.id ? 'selected' : ''}`}
                                role="button" tabIndex={0} aria-pressed={selectedTemplate === tpl.id}
                                onClick={() => setSelectedTemplate(tpl.id)}
                                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedTemplate(tpl.id); } }}
                                style={{ '--tpl-accent': tpl.color }}
                            >
                                <div className="template-card-icon">{tpl.icon}</div>
                                <h3>{tpl.name}</h3>
                                <p>{tpl.description}</p>
                                <p className="hint" style={{ fontWeight: 600, color: tpl.atsSafe ? '#047857' : '#b45309' }}>
                                    {tpl.atsSafe ? '✓ ATS-safe: recommended' : '⚠ Nice design, but some employer software can misread columns and grids'}
                                </p>
                                <div className="template-card-preview">
                                    {/* Mini preview skeleton */}
                                    <div className="mini-preview">
                                        <div className="mini-header" style={{ background: tpl.color }}></div>
                                        <div className="mini-line w80"></div>
                                        <div className="mini-line w60"></div>
                                        <div className="mini-line w90"></div>
                                        <div className="mini-line w40"></div>
                                        <div className="mini-line w70"></div>
                                    </div>
                                </div>
                                {selectedTemplate === tpl.id && (
                                    <div className="template-selected-badge">✓ Selected</div>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="builder-actions">
                        <button className="btn btn-ghost" onClick={() => goToStep(1)}>
                            ← Back to Data
                        </button>
                        <button className="btn btn-primary btn-lg" onClick={() => goToStep(3)} disabled={!selectedTemplate}>
                            Next: Preview Resume →
                        </button>
                    </div>
                </div>
            )}

            {/* ════════ STEP 3: Preview ════════ */}
            {step === 3 && SelectedComponent && (
                <div className="builder-step">
                    <div className="builder-step-header">
                        <h2>👁️ Check your resume</h2>
                        <p>Fix the points below to raise your ATS score, then download your resume.</p>
                    </div>

                    <section aria-label="ATS check" className="ats-panel" style={{ margin: '0 auto 24px', maxWidth: 720, padding: 20, borderRadius: 16, border: '1px solid var(--border-glass)', background: 'var(--bg-card)' }}>
                        <h3 style={{ margin: 0 }}>ATS score: {ats.score}/100</h3>
                        <div role="progressbar" aria-valuenow={ats.score} aria-valuemin={0} aria-valuemax={100} style={{ height: 10, borderRadius: 99, background: 'var(--bg-secondary)', margin: '10px 0 14px', overflow: 'hidden' }}>
                            <div style={{ width: `${ats.score}%`, height: '100%', background: ats.score >= 80 ? '#059669' : ats.score >= 50 ? '#d97706' : '#dc2626' }} />
                        </div>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
                            {ats.checks.map((c) => <li key={c.id}>{c.ok ? `✅ ${c.label}` : `⚠️ ${c.tip}`}</li>)}
                            {!TEMPLATES.find((t) => t.id === selectedTemplate)?.atsSafe && <li>⚠️ This template uses columns or grids. For job applications, Classic Professional is safer.</li>}
                        </ul>
                    </section>

                    <div className="resume-preview-container">
                        <div className="resume-preview-paper" id="resume-preview">
                            <SelectedComponent data={formData} />
                        </div>
                    </div>

                    <div className="builder-actions">
                        <button className="btn btn-ghost" onClick={() => goToStep(2)}>
                            ← Change Template
                        </button>
                        <button className="btn btn-ghost" onClick={() => goToStep(1)}>
                            ✏️ Edit Data
                        </button>
                        <button className="btn btn-primary btn-lg" onClick={() => {
                            window.print();
                        }}>
                            🖨️ Print / Download PDF
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
