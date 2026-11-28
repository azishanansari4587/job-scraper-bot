import React, { useState, useEffect } from 'react';
import { X, FileText, Mail, ExternalLink, ShieldAlert, CheckCircle2, Sparkles, Copy } from 'lucide-react';
import {
    analyzeJobById,
    prepareJobApplication,
    approveAndSendApplication,
    fetchApplicationPdfBlobUrl,
    updateJobStatus,
} from '../services/api';

function parseJsonSafe(str, fallback = null) {
    if (!str) return fallback;
    if (typeof str === 'object') return str;
    try { return JSON.parse(str); } catch { return fallback; }
}

export default function ApplicationModal({ job, initialApp = null, onClose, showToast, onUpdated }) {
    const [analyzing, setAnalyzing] = useState(false);
    const [preparing, setPreparing] = useState(false);
    const [sending, setSending] = useState(false);
    const [currentJob, setCurrentJob] = useState(job);
    const [application, setApplication] = useState(initialApp);
    const [documents, setDocuments] = useState(null);
    const [subject, setSubject] = useState(initialApp?.subject || '');
    const [body, setBody] = useState(initialApp?.body || '');
    const [pdfUrl, setPdfUrl] = useState(null);

    useEffect(() => {
        setCurrentJob(job);
    }, [job]);

    useEffect(() => {
        if (application?.id && application?.attachmentPath) {
            fetchApplicationPdfBlobUrl(application.id)
                .then((url) => setPdfUrl(url))
                .catch(() => setPdfUrl(null));
        }
        return () => {
            if (pdfUrl) URL.revokeObjectURL(pdfUrl);
        };
    }, [application?.id, application?.attachmentPath]);

    if (!currentJob) return null;

    const analysis = parseJsonSafe(currentJob.matchReason, null);
    const scamReasons = parseJsonSafe(currentJob.scamReasons, []);
    const contactEmail = currentJob.contactEmail || currentJob.email || application?.toEmail || null;

    const handleAnalyze = async () => {
        setAnalyzing(true);
        try {
            const res = await analyzeJobById(currentJob.id);
            if (res.job) setCurrentJob(res.job);
            showToast?.('✅ Job analysis complete!');
            onUpdated?.();
        } catch (err) {
            showToast?.(`❌ Analysis failed: ${err.response?.data?.error || err.message}`);
        } finally {
            setAnalyzing(false);
        }
    };

    const handlePrepare = async () => {
        setPreparing(true);
        try {
            const res = await prepareJobApplication(currentJob.id);
            setApplication(res.application);
            setDocuments(res.documents);
            setSubject(res.application?.subject || res.documents?.emailSubject || '');
            setBody(res.application?.body || res.documents?.coverLetter || '');
            showToast?.('✅ Tailored CV & cover letter generated!');
            onUpdated?.();
        } catch (err) {
            showToast?.(`❌ CV generation failed: ${err.response?.data?.error || err.message}`);
        } finally {
            setPreparing(false);
        }
    };

    const handleApproveAndSend = async () => {
        if (!application?.id) return;
        setSending(true);
        try {
            const res = await approveAndSendApplication(application.id, { subject, body });
            setApplication(res.data);
            if (res.job) setCurrentJob(res.job);
            showToast?.(res.dryRun ? '🧪 DRY_RUN: Email logged (not sent)' : `✅ Email sent to ${application.toEmail}`);
            onUpdated?.();
        } catch (err) {
            showToast?.(`❌ Send failed: ${err.response?.data?.error || err.message}`);
        } finally {
            setSending(false);
        }
    };

    const handleStatusChange = async (newStatus) => {
        try {
            const res = await updateJobStatus(currentJob.id, newStatus);
            if (res.data) setCurrentJob(res.data);
            showToast?.(`✅ Status updated to ${newStatus}`);
            onUpdated?.();
        } catch {
            showToast?.('❌ Failed to update status');
        }
    };

    return (
        <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#0f1117] border border-gray-200 dark:border-white/10 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-6 text-slate-900 dark:text-gray-100">
                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b border-gray-200 dark:border-white/10 pb-4">
                    <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="px-2 py-0.5 rounded text-xs font-bold bg-blue-500/15 text-blue-500">
                                {currentJob.category || 'UNKNOWN'}{currentJob.subCategory ? ` · ${currentJob.subCategory}` : ''}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                                currentJob.scamRisk === 'high' ? 'bg-red-500/20 text-red-400'
                                    : currentJob.scamRisk === 'medium' ? 'bg-amber-500/20 text-amber-400'
                                    : 'bg-emerald-500/20 text-emerald-400'
                            }`}>
                                Scam Risk: {currentJob.scamRisk || 'low'}
                            </span>
                            {typeof currentJob.matchScore === 'number' && (
                                <span className="px-2 py-0.5 rounded text-xs font-bold bg-purple-500/20 text-purple-400">
                                    Match: {currentJob.matchScore}%
                                </span>
                            )}
                        </div>
                        <h2 className="text-xl font-bold">{currentJob.title}</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            {currentJob.company || 'Unknown'} · {currentJob.emirate || currentJob.city || currentJob.location || 'UAE'}
                            {currentJob.salaryRange ? ` · ${currentJob.salaryRange}` : ''}
                        </p>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10">
                        <X size={20} />
                    </button>
                </div>

                {/* Scam Warnings */}
                {Array.isArray(scamReasons) && scamReasons.length > 0 && (
                    <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-600 dark:text-red-300 flex gap-2">
                        <ShieldAlert size={18} className="shrink-0 mt-0.5" />
                        <div>
                            <div className="font-bold">Red Flags Detected:</div>
                            <ul className="list-disc ml-4">{scamReasons.map((r, i) => <li key={i}>{r}</li>)}</ul>
                        </div>
                    </div>
                )}

                {/* Analysis Section */}
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-white/[0.03] border border-gray-200 dark:border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="font-bold text-sm flex items-center gap-2"><Sparkles size={16} className="text-purple-500" /> AI Fit Analysis</h3>
                        <div className="flex items-center gap-2">
                            <select
                                value={currentJob.status || 'new'}
                                onChange={(e) => handleStatusChange(e.target.value)}
                                className="text-xs rounded-lg border border-gray-300 dark:border-white/15 bg-white dark:bg-[#181b24] px-2.5 py-1.5"
                            >
                                <option value="new">Status: New</option>
                                <option value="applied">Status: Applied</option>
                                <option value="interview">Status: Interview</option>
                                <option value="rejected">Status: Rejected</option>
                            </select>
                            <button
                                onClick={handleAnalyze}
                                disabled={analyzing}
                                className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold disabled:opacity-50"
                            >
                                {analyzing ? 'Analyzing...' : (analysis ? 'Re-Analyze' : 'Analyze Fit')}
                            </button>
                        </div>
                    </div>

                    {analysis ? (
                        <div className="space-y-2 text-sm">
                            {analysis.summary && <p className="text-gray-700 dark:text-gray-300">{analysis.summary}</p>}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                                <div>
                                    <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-1">Matched Skills</div>
                                    <div className="flex flex-wrap gap-1">
                                        {(analysis.matchedSkills || []).map((s, i) => (
                                            <span key={i} className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-xs">{s}</span>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs font-bold text-amber-600 dark:text-amber-400 mb-1">Missing Skills</div>
                                    <div className="flex flex-wrap gap-1">
                                        {(analysis.missingSkills || []).map((s, i) => (
                                            <span key={i} className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-300 text-xs">{s}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <p className="text-xs text-gray-500">Click "Analyze Fit" to score against your profile and resumes.</p>
                    )}
                </div>

                {/* Prepare CV + Review & Send */}
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-white/[0.03] border border-gray-200 dark:border-white/10 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-bold text-sm flex items-center gap-2"><FileText size={16} className="text-blue-500" /> Tailored CV & Application</h3>
                        <button
                            onClick={handlePrepare}
                            disabled={preparing}
                            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold disabled:opacity-50"
                        >
                            {preparing ? 'Generating Grounded PDF...' : (application ? 'Regenerate CV & Cover Letter' : 'Prepare CV & Cover Letter')}
                        </button>
                    </div>

                    {documents && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-white dark:bg-black/20 p-3 rounded-xl border border-gray-200 dark:border-white/10">
                            <div>
                                <span className="font-bold text-emerald-500">Covered Keywords: </span>
                                {(documents.coveredKeywords || []).join(', ') || 'None'}
                            </div>
                            <div>
                                <span className="font-bold text-amber-500">Missing (User Lacks): </span>
                                {(documents.missingKeywords || []).join(', ') || 'None'}
                            </div>
                        </div>
                    )}

                    {application && (
                        <div className="space-y-3">
                            {pdfUrl && (
                                <div className="flex items-center justify-between bg-blue-500/10 border border-blue-500/20 p-3 rounded-xl">
                                    <span className="text-xs font-semibold flex items-center gap-2">
                                        <CheckCircle2 size={16} className="text-blue-500" /> Grounded ATS PDF Ready
                                    </span>
                                    <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-blue-500 underline">
                                        Preview / Download PDF →
                                    </a>
                                </div>
                            )}

                            {contactEmail ? (
                                <div className="space-y-3 border-t border-gray-200 dark:border-white/10 pt-3">
                                    <div className="text-xs text-gray-500">
                                        <strong>To (from posting):</strong> <span className="font-mono text-blue-500">{contactEmail}</span>
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold block mb-1">Email Subject</label>
                                        <input
                                            type="text"
                                            value={subject}
                                            onChange={(e) => setSubject(e.target.value)}
                                            className="w-full rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-[#141720] px-3 py-2 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold block mb-1">Cover Letter (Plain Text)</label>
                                        <textarea
                                            rows={6}
                                            value={body}
                                            onChange={(e) => setBody(e.target.value)}
                                            className="w-full rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-[#141720] px-3 py-2 text-sm"
                                        />
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <button
                                            onClick={handleApproveAndSend}
                                            disabled={sending || application.status === 'sent'}
                                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 disabled:opacity-50"
                                        >
                                            <Mail size={14} />
                                            {application.status === 'sent' ? 'Sent' : (sending ? 'Sending...' : 'Review & Send From My Mailbox')}
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3 border-t border-gray-200 dark:border-white/10 pt-3">
                                    <p className="text-xs text-amber-500 font-semibold">
                                        No employer email address was published in this posting (applyMethod = portal). Use the portal link below with your generated PDF and copy-ready cover letter:
                                    </p>
                                    <textarea
                                        rows={5}
                                        value={body}
                                        onChange={(e) => setBody(e.target.value)}
                                        className="w-full rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-[#141720] px-3 py-2 text-sm"
                                    />
                                    <div className="flex flex-wrap gap-2 justify-end">
                                        <button
                                            onClick={() => { navigator.clipboard.writeText(body); showToast?.('📋 Cover letter copied!'); }}
                                            className="px-3 py-2 rounded-xl bg-gray-200 dark:bg-white/10 text-xs font-bold flex items-center gap-1.5"
                                        >
                                            <Copy size={14} /> Copy Cover Letter
                                        </button>
                                        <a
                                            href={currentJob.applyUrl || currentJob.jobLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5"
                                        >
                                            Apply on Portal <ExternalLink size={14} />
                                        </a>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Job Description */}
                {currentJob.description && (
                    <div>
                        <h3 className="font-bold text-sm mb-2">Job Description</h3>
                        <div className="text-xs text-gray-600 dark:text-gray-300 whitespace-pre-wrap max-h-60 overflow-y-auto p-3 rounded-xl bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10">
                            {currentJob.description}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
