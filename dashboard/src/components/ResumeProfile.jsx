import React, { useState, useEffect } from 'react';
import { fetchProfile, updateProfile } from '../services/api';

export default function ResumeProfile({ showToast }) {
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        phone: '',
        location: '',
        title: '',
        skills: '',
        projects: '',
        experience: '',
        education: '',
        certifications: '',
        languages: '',
        targetCountries: 'UAE, Saudi Arabia, Qatar',
        targetRoleGroups: 'IT_SUPPORT, WEB, NON_IT',
        visaStatus: 'In India',
        noticePeriod: 'Immediate',
        expectedSalary: '',
        linkedinUrl: '',
        portfolioUrl: '',
    });
    const [completeness, setCompleteness] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const data = await fetchProfile();
            if (data?.completeness) setCompleteness(data.completeness);
            if (data && data.name) {
                setProfile((prev) => ({ ...prev, ...data }));
            }
        } catch (error) {
            console.error('Failed to load profile:', error);
            showToast('❌ Failed to load Resume Profile');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProfile((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await updateProfile(profile);
            if (res?.completeness) setCompleteness(res.completeness);
            showToast('✅ Profile saved successfully!');
        } catch (error) {
            console.error('Save failed:', error);
            showToast('❌ Failed to save profile');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="loading">Loading Profile...</div>;

    return (
        <div className="resume-profile">
            <div className="profile-header">
                <h2>📝 Fresher UAE Profile & CV Ground Truth</h2>
                <p>Only real facts entered here (or in uploaded PDFs) are allowed in tailored CVs and cover letters.</p>
            </div>

            {completeness && (
                <div className={`mb-6 p-4 rounded-xl border ${completeness.completeForCv
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                    }`}>
                    <div className="font-bold text-sm">
                        {completeness.completeForCv
                            ? '✅ Profile is ready for tailored CV generation'
                            : '⚠️ CV generation is blocked until required fields are filled:'}
                    </div>
                    {completeness.missingRequired?.length > 0 && (
                        <div className="text-xs mt-1">
                            <strong>Missing required:</strong> {completeness.missingRequired.join(', ')}
                        </div>
                    )}
                    {completeness.missingRecommended?.length > 0 && (
                        <div className="text-xs mt-1 opacity-85">
                            <strong>Recommended:</strong> {completeness.missingRecommended.join(', ')}
                        </div>
                    )}
                </div>
            )}

            <form onSubmit={handleSave} className="profile-form">
                <div className="form-row">
                    <div className="form-group">
                        <label>Full Name *</label>
                        <input type="text" name="name" value={profile.name || ''} onChange={handleChange} required placeholder="Zishan Ansari" />
                    </div>
                    <div className="form-group">
                        <label>Email Address *</label>
                        <input type="email" name="email" value={profile.email || ''} onChange={handleChange} required placeholder="zishan@example.com" />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Phone Number *</label>
                        <input type="text" name="phone" value={profile.phone || ''} onChange={handleChange} placeholder="+971 50 123 4567" />
                    </div>
                    <div className="form-group">
                        <label>Current Location *</label>
                        <input type="text" name="location" value={profile.location || ''} onChange={handleChange} placeholder="Dubai, UAE or Mumbai, India" />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Target Job Title *</label>
                        <input type="text" name="title" value={profile.title || ''} onChange={handleChange} required placeholder="Junior Web Developer / IT Support" />
                    </div>
                    <div className="form-group">
                        <label>UAE Visa Status</label>
                        <select name="visaStatus" value={profile.visaStatus || 'In India'} onChange={handleChange}>
                            <option value="In India">In India (needs visa sponsorship)</option>
                            <option value="UAE Visit Visa">UAE Visit Visa</option>
                            <option value="UAE Residence Visa">UAE Residence Visa</option>
                        </select>
                    </div>
                </div>

                <div className="form-group">
                    <label>Core Skills * <span>(Comma separated — e.g. React, Node.js, Windows, Active Directory, Troubleshooting)</span></label>
                    <textarea name="skills" value={profile.skills || ''} onChange={handleChange} rows="3" placeholder="React, Node.js, MySQL, Windows 11, Networking, Ticketing..."></textarea>
                </div>

                <div className="form-group">
                    <label>Projects * <span>(Name, tech stack, what you built, link — one project per line or JSON)</span></label>
                    <textarea name="projects" value={profile.projects || ''} onChange={handleChange} rows="4" placeholder="UAE Job Hunter | Node.js, React, MySQL | Built scraper & ATS CV builder | https://github.com/..."></textarea>
                </div>

                <div className="form-group">
                    <label>Internships / Freelance / Work Experience</label>
                    <textarea name="experience" value={profile.experience || ''} onChange={handleChange} rows="5" placeholder="Web Development Intern at XYZ (2025) - Built responsive React pages..."></textarea>
                </div>

                <div className="form-group">
                    <label>Education * <span>(Degree, university, graduation year)</span></label>
                    <textarea name="education" value={profile.education || ''} onChange={handleChange} rows="3" placeholder="B.Sc. Computer Science - University of Mumbai, 2025"></textarea>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Certifications</label>
                        <input type="text" name="certifications" value={profile.certifications || ''} onChange={handleChange} placeholder="CompTIA A+, Google IT Support, AWS Cloud Practitioner" />
                    </div>
                    <div className="form-group">
                        <label>Languages</label>
                        <input type="text" name="languages" value={profile.languages || ''} onChange={handleChange} placeholder="English (Fluent), Hindi, Urdu" />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Target Role Groups</label>
                        <input type="text" name="targetRoleGroups" value={profile.targetRoleGroups || ''} onChange={handleChange} placeholder="IT_SUPPORT, WEB, NON_IT" />
                    </div>
                    <div className="form-group">
                        <label>Notice Period</label>
                        <input type="text" name="noticePeriod" value={profile.noticePeriod || ''} onChange={handleChange} placeholder="Immediate" />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Expected Salary (AED / month)</label>
                        <input type="number" name="expectedSalary" value={profile.expectedSalary || ''} onChange={handleChange} placeholder="5000" />
                    </div>
                    <div className="form-group">
                        <label>Target Countries</label>
                        <input type="text" name="targetCountries" value={profile.targetCountries || ''} onChange={handleChange} placeholder="UAE, Saudi Arabia, Qatar" />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>LinkedIn URL</label>
                        <input type="url" name="linkedinUrl" value={profile.linkedinUrl || ''} onChange={handleChange} placeholder="https://linkedin.com/in/..." />
                    </div>
                    <div className="form-group">
                        <label>Portfolio / GitHub URL</label>
                        <input type="url" name="portfolioUrl" value={profile.portfolioUrl || ''} onChange={handleChange} placeholder="https://github.com/..." />
                    </div>
                </div>

                <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : '💾 Save Profile'}
                </button>
            </form>
        </div>
    );
}
