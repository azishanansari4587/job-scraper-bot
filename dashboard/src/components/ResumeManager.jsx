import React, { useState, useEffect, useRef } from 'react';
import { fetchResumes, uploadResume, deleteResume, getResume, updateResumeText, analyzeResume } from '../services/api';

export default function ResumeManager({ showToast }) {
    const [resumes, setResumes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);

    // Modal & ATS State
    const [selectedResumeId, setSelectedResumeId] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [resumeData, setResumeData] = useState(null); // holds parsedText
    const [editText, setEditText] = useState('');
    const [isFetchingResume, setIsFetchingResume] = useState(false);

    // Analysis State
    const [analysisData, setAnalysisData] = useState(null); // {score, hints, message}
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        loadResumes();
    }, []);

    const loadResumes = async () => {
        setLoading(true);
        try {
            const res = await fetchResumes();
            if (res.success) {
                setResumes(res.data);
            }
        } catch (error) {
            console.error('Failed to load resumes:', error);
            showToast('❌ Failed to load uploaded resumes');
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.type !== 'application/pdf') {
            showToast('❌ Only PDF files are allowed.');
            return;
        }

        setUploading(true);
        try {
            const res = await uploadResume(file);
            if (res.success) {
                showToast('✅ Resume uploaded and parsed successfully!');
                loadResumes(); // Refresh list
            }
        } catch (error) {
            console.error('Upload failed:', error);
            showToast('❌ Failed to upload resume (Check server logs)');
        } finally {
            setUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = ''; // Reset input
            }
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this resume?')) return;

        try {
            const res = await deleteResume(id);
            if (res.success) {
                showToast('🗑️ Resume deleted.');
                setResumes(resumes.filter(r => r.id !== id));
            }
        } catch (error) {
            console.error('Failed to delete resume:', error);
            showToast('❌ Failed to delete resume');
        }
    };

    const handleEditAnalyze = async (id) => {
        setSelectedResumeId(id);
        setIsModalOpen(true);
        setIsFetchingResume(true);
        setAnalysisData(null); // Reset previous analysis

        try {
            const res = await getResume(id);
            if (res.success) {
                setResumeData(res.data);
                setEditText(res.data.parsedText || '');
            } else {
                showToast('❌ Failed to fetch resume details');
                setIsModalOpen(false);
            }
        } catch (error) {
            showToast('❌ Error fetching resume details');
            setIsModalOpen(false);
        } finally {
            setIsFetchingResume(false);
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedResumeId(null);
        setResumeData(null);
        setAnalysisData(null);
    };

    const handleAnalyze = async () => {
        if (!selectedResumeId) return;
        setIsAnalyzing(true);
        try {
            const res = await analyzeResume(selectedResumeId);
            if (res.success) {
                setAnalysisData(res.data);
                showToast('✅ ATS Analysis complete');
            } else {
                showToast('❌ ATS Analysis failed');
            }
        } catch (error) {
            showToast('❌ Error running ATS Analysis');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleSaveText = async () => {
        if (!selectedResumeId) return;
        setIsSaving(true);
        try {
            const res = await updateResumeText(selectedResumeId, editText);
            if (res.success) {
                showToast('✅ Saved extracted text');
                setResumeData({ ...resumeData, parsedText: editText });
            } else {
                showToast('❌ Failed to update text');
            }
        } catch (error) {
            showToast('❌ Error updating text');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="resume-manager">
            <div className="profile-header">
                <h2>📑 Static Resumes (PDFs)</h2>
                <p>Upload your pre-designed PDF resumes here. When auto-applying to a job, the AI will evaluate these PDFs first to see if any are a perfect match for the specific job description before generating a dynamic one.</p>
            </div>

            <div className="upload-section">
                <input
                    type="file"
                    accept="application/pdf"
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                />
                <button
                    className="btn btn-primary"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                >
                    {uploading ? '⏳ Uploading & Parsing...' : '📤 Upload New PDF Resume'}
                </button>
            </div>

            <div className="resume-list">
                {loading ? (
                    <div className="loading">Loading resumes...</div>
                ) : resumes.length === 0 ? (
                    <div className="empty-state">
                        <span className="empty-icon">📄</span>
                        <p>No static resumes uploaded yet. Flow will default to dynamic generation.</p>
                    </div>
                ) : (
                    <table className="job-table resume-table">
                        <thead>
                            <tr>
                                <th>File Name</th>
                                <th>Uploaded On</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {resumes.map(resume => (
                                <tr key={resume.id}>
                                    <td className="job-title">{resume.originalName}</td>
                                    <td className="job-posted">{new Date(resume.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <button
                                            className="btn btn-primary"
                                            style={{ marginRight: '8px', padding: '4px 12px' }}
                                            onClick={() => handleEditAnalyze(resume.id)}
                                            title="Analyze & Edit Text"
                                        >
                                            ✨ Analyze & Edit
                                        </button>
                                        <a
                                            href={`/api/resumes/view/${resume.filename}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn btn-ghost"
                                            style={{ marginRight: '8px', textDecoration: 'none' }}
                                            title="View this resume"
                                        >
                                            👁️
                                        </a>
                                        <button
                                            className="btn btn-ghost delete-btn"
                                            onClick={() => handleDelete(resume.id)}
                                            title="Delete this resume"
                                        >
                                            🗑️
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* ATS Analyzer Modal */}
            {isModalOpen && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>🧠 Resume ATS Analyzer & Editor</h2>
                            <button className="modal-close" onClick={handleCloseModal}>&times;</button>
                        </div>
                        <div className="modal-body">
                            {isFetchingResume ? (
                                <p className="loading">Loading resume data...</p>
                            ) : (
                                <>
                                    <div className="ats-section">
                                        <h3>🤖 AI ATS Checker</h3>
                                        <p>Click below to evaluate your resume against standard ATS parsers. The AI will score your resume and give actionable hints.</p>

                                        {!analysisData ? (
                                            <button className="btn btn-secondary" onClick={handleAnalyze} disabled={isAnalyzing}>
                                                {isAnalyzing ? '⏳ Running Analysis...' : '🔍 Run ATS Analysis'}
                                            </button>
                                        ) : (
                                            <div className="ats-results">
                                                <div className="ats-score-container">
                                                    <div className={`ats-score-badge ${analysisData.score >= 80 ? 'score-high' : analysisData.score >= 50 ? 'score-med' : 'score-low'}`}>
                                                        {analysisData.score}
                                                        <span>/100 Score</span>
                                                    </div>
                                                </div>
                                                <div className="hints-box">
                                                    <h4>💡 Improvement Hints</h4>
                                                    <ul className="hints-list">
                                                        {analysisData.hints.map((hint, i) => (
                                                            <li key={i}>{hint}</li>
                                                        ))}
                                                    </ul>
                                                    <button className="btn btn-outline" onClick={handleAnalyze} disabled={isAnalyzing} style={{ marginTop: '10px' }}>
                                                        {isAnalyzing ? '⏳ Re-evaluating...' : '🔄 Re-evaluate'}
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="editor-section" style={{ marginTop: '30px', paddingTop: '20px', borderTop: '1px solid var(--border-color)' }}>
                                        <h3>📝 Extracted Text Editor</h3>
                                        <p>This is what the bot sees when matching your resume. Edit the text below to include missing keywords or fix parsing errors.</p>
                                        <textarea
                                            className="parsed-text-editor"
                                            value={editText}
                                            onChange={(e) => setEditText(e.target.value)}
                                            placeholder="Resume text goes here..."
                                        />
                                        <div className="modal-actions">
                                            <button className="btn btn-outline" onClick={handleCloseModal}>Cancel</button>
                                            <button className="btn btn-primary" onClick={handleSaveText} disabled={isSaving}>
                                                {isSaving ? '⏳ Saving...' : '💾 Save Changes'}
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
