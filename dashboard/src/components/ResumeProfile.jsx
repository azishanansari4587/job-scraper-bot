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
        experience: '',
        education: '',
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const data = await fetchProfile();
            if (data && data.name) {
                setProfile(data);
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
            await updateProfile(profile);
            showToast('✅ Profile saved successfully! Base resume updated.');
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
                <h2>📝 AI Resume Profile</h2>
                <p>Fill out your basic details here. The AI will use this raw data combined with the job description to instantly generate and upload a tailored ATS resume when auto-applying.</p>
            </div>

            <form onSubmit={handleSave} className="profile-form">
                <div className="form-row">
                    <div className="form-group">
                        <label>Full Name</label>
                        <input type="text" name="name" value={profile.name} onChange={handleChange} required placeholder="Jane Doe" />
                    </div>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input type="email" name="email" value={profile.email} onChange={handleChange} required placeholder="jane@example.com" />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Phone Number</label>
                        <input type="text" name="phone" value={profile.phone} onChange={handleChange} placeholder="+1 555 123 4567" />
                    </div>
                    <div className="form-group">
                        <label>Location</label>
                        <input type="text" name="location" value={profile.location} onChange={handleChange} placeholder="San Francisco, CA" />
                    </div>
                </div>

                <div className="form-group">
                    <label>Target Job Title</label>
                    <input type="text" name="title" value={profile.title} onChange={handleChange} required placeholder="Senior Software Engineer" />
                </div>

                <div className="form-group">
                    <label>Core Skills <span>(Comma separated)</span></label>
                    <textarea name="skills" value={profile.skills} onChange={handleChange} rows="3" placeholder="JavaScript, React, Node.js, Python, AWS..."></textarea>
                </div>

                <div className="form-group">
                    <label>Work Experience <span>(Paste your base resume experience here)</span></label>
                    <textarea name="experience" value={profile.experience} onChange={handleChange} rows="8" placeholder="- Software Engineer at TechCorp...&#10;- Built scalable microservices..."></textarea>
                </div>

                <div className="form-group">
                    <label>Education</label>
                    <textarea name="education" value={profile.education} onChange={handleChange} rows="3" placeholder="B.S. in Computer Science - University of Technology, 2020"></textarea>
                </div>

                <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : '💾 Save Profile'}
                </button>
            </form>
        </div>
    );
}
