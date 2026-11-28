import React, { useState, useEffect } from 'react';
import { fetchApplications, skipApplication, updateJobStatus, approveAndSendApplication, fetchApplicationPdfBlobUrl } from '../services/api';
import { Mail, FileText, SkipForward, RefreshCw, ExternalLink } from 'lucide-react';

export default function ApplicationsManager({ showToast }) {
    const [apps, setApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);

    const loadApps = async () => {
        setLoading(true);
        try {
            const res = await fetchApplications();
            setApps(res.data || []);
        } catch (err) {
            showToast?.('❌ Failed to load applications');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadApps();
    }, []);

    const handleSend = async (app) => {
        setBusyId(app.id);
        try {
            const res = await approveAndSendApplication(app.id);
            showToast?.(res.dryRun ? '🧪 DRY_RUN: Email logged without sending' : `✅ Sent to ${app.toEmail}`);
            loadApps();
        } catch (err) {
            showToast?.(`❌ Send failed: ${err.response?.data?.error || err.message}`);
            loadApps();
        } finally {
            setBusyId(null);
        }
    };

    const handleSkip = async (appId) => {
        setBusyId(appId);
        try {
            await skipApplication(appId);
            showToast?.('⏭️ Application skipped');
            loadApps();
        } catch {
            showToast?.('❌ Failed to skip application');
        } finally {
            setBusyId(null);
        }
    };

    const handlePreviewPdf = async (appId) => {
        try {
            const url = await fetchApplicationPdfBlobUrl(appId);
            window.open(url, '_blank', 'noopener,noreferrer');
        } catch {
            showToast?.('❌ Failed to load PDF');
        }
    };

    const handleJobStatus = async (jobId, status) => {
        try {
            await updateJobStatus(jobId, status);
            showToast?.(`✅ Job marked as ${status}`);
            loadApps();
        } catch {
            showToast?.('❌ Failed to update job status');
        }
    };

    const counts = apps.reduce((acc, a) => {
        acc[a.status] = (acc[a.status] || 0) + 1;
        return acc;
    }, {});

    return (
        <div className="space-y-6 text-slate-900 dark:text-gray-100">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-black">📬 Applications Queue</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Review tailored CVs, approve mailbox emails, and track outcomes.
                    </p>
                </div>
                <button onClick={loadApps} className="btn btn-ghost flex items-center gap-2">
                    <RefreshCw size={14} /> Refresh
                </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {['draft', 'sent', 'failed', 'skipped'].map((st) => (
                    <div key={st} className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-glass)]">
                        <div className="text-xs uppercase font-bold text-gray-400">{st}</div>
                        <div className="text-2xl font-black mt-1">{counts[st] || 0}</div>
                    </div>
                ))}
            </div>

            {loading ? (
                <div className="p-12 text-center text-gray-400">Loading applications...</div>
            ) : apps.length === 0 ? (
                <div className="p-12 text-center text-gray-400 rounded-2xl border border-[var(--border-glass)]">
                    No application drafts yet. Open any job and click <strong>Prepare CV</strong>!
                </div>
            ) : (
                <div className="space-y-3">
                    {apps.map((app) => (
                        <div key={app.id} className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                                        app.status === 'sent' ? 'bg-emerald-500/20 text-emerald-400'
                                            : app.status === 'failed' ? 'bg-red-500/20 text-red-400'
                                            : app.status === 'skipped' ? 'bg-gray-500/20 text-gray-400'
                                            : 'bg-blue-500/20 text-blue-400'
                                    }`}>
                                        {app.status}
                                    </span>
                                    <h3 className="font-bold text-base">{app.job?.title || `Job #${app.jobId}`}</h3>
                                    {app.job?.company && <span className="text-xs text-gray-400">· {app.job.company}</span>}
                                </div>
                                <div className="text-xs text-gray-400">
                                    {app.toEmail ? `📧 ${app.toEmail}` : '🔗 Portal application (no email in posting)'}
                                    {app.subject ? ` · Subject: ${app.subject}` : ''}
                                </div>
                                {app.error && (
                                    <div className="text-xs text-red-400">Error: {app.error}</div>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                {app.attachmentPath && (
                                    <button
                                        onClick={() => handlePreviewPdf(app.id)}
                                        className="px-3 py-1.5 rounded-lg bg-gray-200 dark:bg-white/10 text-xs font-bold flex items-center gap-1"
                                    >
                                        <FileText size={13} /> PDF
                                    </button>
                                )}
                                {app.toEmail && app.status !== 'sent' && (
                                    <button
                                        onClick={() => handleSend(app)}
                                        disabled={busyId === app.id}
                                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 disabled:opacity-50"
                                    >
                                        <Mail size={13} /> {busyId === app.id ? 'Sending...' : 'Approve & Send'}
                                    </button>
                                )}
                                {!app.toEmail && app.job?.applyUrl && (
                                    <a
                                        href={app.job.applyUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold flex items-center gap-1"
                                    >
                                        Portal <ExternalLink size={13} />
                                    </a>
                                )}
                                {app.status === 'draft' && (
                                    <button
                                        onClick={() => handleSkip(app.id)}
                                        disabled={busyId === app.id}
                                        className="px-3 py-1.5 rounded-lg bg-gray-200 dark:bg-white/10 text-xs font-bold flex items-center gap-1"
                                    >
                                        <SkipForward size={13} /> Skip
                                    </button>
                                )}
                                {app.job && (
                                    <select
                                        value={app.job.status || 'new'}
                                        onChange={(e) => handleJobStatus(app.job.id, e.target.value)}
                                        className="text-xs rounded-lg border border-gray-300 dark:border-white/15 bg-white dark:bg-[#181b24] px-2 py-1.5"
                                    >
                                        <option value="new">New</option>
                                        <option value="applied">Applied</option>
                                        <option value="interview">Interview</option>
                                        <option value="rejected">Rejected</option>
                                    </select>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
