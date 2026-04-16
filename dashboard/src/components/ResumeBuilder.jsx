import React, { useState, useEffect } from 'react';
import { TEMPLATES } from './ResumeTemplates';
import { fetchProfile } from '../services/api';

/**
 * AI Resume Builder — Multi-Step Wizard
 * Step 1: Fill Data → Step 2: Select Template → Step 3: Preview Resume
 */
export default function ResumeBuilder({ showToast }) {
    const [step, setStep] = useState(1);
    const [selectedTemplate, setSelectedTemplate] = useState(null);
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
            showToast('❌ Name aur Email required hai!');
            return;
        }
        if (target === 3 && !selectedTemplate) {
            showToast('❌ Pehle ek template select karo!');
            return;
        }
        setStep(target);
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const SelectedComponent = selectedTemplate ? TEMPLATES.find(t => t.id === selectedTemplate)?.Component : null;

    if (loading) return <div className="loading">Loading Resume Builder...</div>;

    return (
        <div className="resume-builder">
            {/* Step Indicator */}
            <div className="step-indicator">
                <div className={`step-item ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
                    <div className="step-circle">1</div>
                    <span>Fill Data</span>
                </div>
                <div className="step-line-connector"></div>
                <div className={`step-item ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}>
                    <div className="step-circle">2</div>
                    <span>Choose Template</span>
                </div>
                <div className="step-line-connector"></div>
                <div className={`step-item ${step >= 3 ? 'active' : ''}`}>
                    <div className="step-circle">3</div>
                    <span>Preview</span>
                </div>
            </div>

            {/* ════════ STEP 1: Fill Data ════════ */}
            {step === 1 && (
                <div className="builder-step">
                    <div className="builder-step-header">
                        <h2>📝 Fill Your Resume Data</h2>
                        <p>Apni saari details yahan dalo. Yeh data directly resume mein use hoga. Jitna detail doge, utna better resume banega!</p>
                    </div>

                    <form className="builder-form" onSubmit={(e) => { e.preventDefault(); goToStep(2); }}>
                        {/* Personal Info */}
                        <div className="builder-section-label">👤 Personal Information</div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Full Name <span className="required">*</span></label>
                                <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="Zishan Ansari" />
                            </div>
                            <div className="form-group">
                                <label>Email <span className="required">*</span></label>
                                <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="zishan@example.com" />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Phone Number</label>
                                <input type="text" name="phone" value={formData.phone} onChange={handleChange} placeholder="+91 98765 43210" />
                            </div>
                            <div className="form-group">
                                <label>Location</label>
                                <input type="text" name="location" value={formData.location} onChange={handleChange} placeholder="Mumbai, India" />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>LinkedIn Profile</label>
                                <input type="text" name="linkedin" value={formData.linkedin} onChange={handleChange} placeholder="linkedin.com/in/yourprofile" />
                            </div>
                            <div className="form-group">
                                <label>GitHub Profile</label>
                                <input type="text" name="github" value={formData.github} onChange={handleChange} placeholder="github.com/yourusername" />
                            </div>
                        </div>

                        {/* Professional Info */}
                        <div className="builder-section-label">💼 Professional Details</div>
                        <div className="form-group">
                            <label>Target Job Title <span className="required">*</span></label>
                            <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="Full Stack Developer" />
                        </div>

                        <div className="form-group">
                            <label>Professional Summary</label>
                            <textarea name="summary" value={formData.summary} onChange={handleChange} rows="3" placeholder="A brief 2-3 line summary about yourself, your experience, and what you bring to the table..."></textarea>
                        </div>

                        <div className="form-group">
                            <label>Core Skills <span className="hint">(Comma separated)</span></label>
                            <textarea name="skills" value={formData.skills} onChange={handleChange} rows="2" placeholder="JavaScript, React, Node.js, Python, MongoDB, AWS, Docker..."></textarea>
                        </div>

                        <div className="form-group">
                            <label>Work Experience</label>
                            <textarea name="experience" value={formData.experience} onChange={handleChange} rows="6" placeholder="Software Engineer at TechCorp (2022-Present)&#10;- Built scalable microservices using Node.js&#10;- Led a team of 5 developers&#10;&#10;Junior Developer at StartupXYZ (2020-2022)&#10;- Developed frontend using React"></textarea>
                        </div>

                        <div className="form-group">
                            <label>Education</label>
                            <textarea name="education" value={formData.education} onChange={handleChange} rows="3" placeholder="B.Tech in Computer Science — XYZ University, 2020&#10;HSC — ABC College, 2016"></textarea>
                        </div>

                        <div className="form-group">
                            <label>Projects</label>
                            <textarea name="projects" value={formData.projects} onChange={handleChange} rows="4" placeholder="Job Scraper Bot — AI-powered job scraping platform&#10;- Built with Node.js, React, Playwright&#10;- Scrapes 10+ job platforms automatically"></textarea>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Certifications</label>
                                <textarea name="certifications" value={formData.certifications} onChange={handleChange} rows="2" placeholder="AWS Certified Developer&#10;Google Cloud Professional"></textarea>
                            </div>
                            <div className="form-group">
                                <label>Languages</label>
                                <input type="text" name="languages" value={formData.languages} onChange={handleChange} placeholder="Hindi, English, Urdu" />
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
                        <h2>🎨 Choose Your Template</h2>
                        <p>Yeh sab templates ATS-friendly hain. Jo bhi tumhare role ke liye best lage, wo select karo!</p>
                    </div>

                    <div className="template-grid">
                        {TEMPLATES.map((tpl) => (
                            <div
                                key={tpl.id}
                                className={`template-card ${selectedTemplate === tpl.id ? 'selected' : ''}`}
                                onClick={() => setSelectedTemplate(tpl.id)}
                                style={{ '--tpl-accent': tpl.color }}
                            >
                                <div className="template-card-icon">{tpl.icon}</div>
                                <h3>{tpl.name}</h3>
                                <p>{tpl.description}</p>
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
                        <h2>👁️ Resume Preview</h2>
                        <p>Yeh raha tumhara resume! Agar kuch change karna hai toh wapis jao aur data ya template change karo.</p>
                    </div>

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
