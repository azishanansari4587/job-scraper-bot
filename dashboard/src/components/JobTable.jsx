import React from 'react';

const LIMIT_OPTIONS = [10, 20, 50, 100];

export default function JobTable({ jobs, loading, pagination, onPageChange, onLimitChange, currentLimit, onSelectJob }) {
    if (loading) {
        return (
            <div className="job-table-wrapper">
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Loading jobs...</p>
                </div>
            </div>
        );
    }

    if (!jobs || jobs.length === 0) {
        return (
            <div className="job-table-wrapper">
                <div className="empty-state">
                    <div className="empty-icon">📭</div>
                    <p>No jobs found. Try adjusting your filters or run the Gulf scraper!</p>
                </div>
            </div>
        );
    }

    const { page = 1, totalPages = 1, total = 0, limit = 20 } = pagination || {};

    return (
        <div className="job-table-wrapper">
            <div className="overflow-x-auto custom-scrollbar">
                <table className="job-table">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Job Title</th>
                            <th>Track</th>
                            <th>Match / Scam</th>
                            <th>Location</th>
                            <th>Salary (AED)</th>
                            <th>Apply Method</th>
                            <th>Platform</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {jobs.map((job, index) => {
                            const contactEmail = job.contactEmail || job.email;
                            const salaryDisplay = job.salaryMin || job.salaryMax
                                ? `${job.salaryMin ? job.salaryMin.toLocaleString() : '?'}–${job.salaryMax ? job.salaryMax.toLocaleString() : '?'} AED`
                                : (job.salaryRange || null);

                            return (
                                <tr key={job.id}>
                                    <td style={{ color: 'var(--text-muted)' }}>
                                        {(page - 1) * limit + index + 1}
                                    </td>
                                    <td>
                                        <div className="job-title flex flex-wrap items-center gap-1.5">
                                            <span>{job.title}</span>
                                            {job.applyToday && (
                                                <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 text-[10px] font-black uppercase">🔥 Apply Today</span>
                                            )}
                                            {job.walkIn && (
                                                <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-400 text-[10px] font-bold uppercase">🚶 Walk-In</span>
                                            )}
                                            {job.isAgency && (
                                                <span className="px-1.5 py-0.5 rounded bg-slate-500/20 text-slate-300 text-[10px] font-semibold">🏢 Agency</span>
                                            )}
                                        </div>
                                        <div className="job-company">🏢 {job.company || 'Unknown'}</div>
                                    </td>
                                    <td>
                                        <div className="flex flex-col gap-1">
                                            <span className={`px-2 py-0.5 rounded text-[11px] font-bold w-fit ${
                                                job.category === 'IT' ? 'bg-blue-500/15 text-blue-400'
                                                    : job.category === 'NON_IT' ? 'bg-purple-500/15 text-purple-400'
                                                    : 'bg-gray-500/15 text-gray-400'
                                            }`}>
                                                {job.category || 'UNKNOWN'}
                                            </span>
                                            {job.subCategory && (
                                                <span className="text-[11px] text-gray-400">{job.subCategory}</span>
                                            )}
                                            <span className={`text-[10px] font-bold ${
                                                job.fitLevel === 'FRESHER_FRIENDLY' ? 'text-emerald-400'
                                                    : job.fitLevel === 'EXPERIENCED' ? 'text-rose-400'
                                                    : 'text-sky-400'
                                            }`}>
                                                {job.fitLevel || 'JUNIOR'}
                                            </span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="flex flex-col gap-1">
                                            <span className="text-xs font-bold">
                                                {typeof job.matchScore === 'number' ? `🎯 ${job.matchScore}%` : '—'}
                                            </span>
                                            <span className={`text-[11px] font-semibold ${
                                                job.scamRisk === 'high' ? 'text-red-400'
                                                    : job.scamRisk === 'medium' ? 'text-amber-400'
                                                    : 'text-emerald-400'
                                            }`}>
                                                {job.scamRisk === 'high' ? '⚠️ High Risk' : job.scamRisk === 'medium' ? '⚡ Medium' : '🛡️ Low Risk'}
                                            </span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="job-location">📍 {job.emirate || job.city || job.location || 'UAE'}</div>
                                        {job.country && <div className="text-[11px] text-gray-400">{job.country}</div>}
                                        {job.visaInfo && job.visaInfo !== 'UNSPECIFIED' && (
                                            <div className="text-[10px] text-indigo-400 font-semibold">{job.visaInfo}</div>
                                        )}
                                    </td>
                                    <td>
                                        {salaryDisplay
                                            ? <span className="job-salary">💰 {salaryDisplay}</span>
                                            : <span style={{ color: 'var(--text-muted)' }}>—</span>
                                        }
                                    </td>
                                    <td>
                                        {contactEmail ? (
                                            <span className="text-xs font-mono text-emerald-400" title={contactEmail}>
                                                📧 {contactEmail.length > 20 ? contactEmail.slice(0, 20) + '…' : contactEmail}
                                            </span>
                                        ) : (
                                            <span className="text-xs text-blue-400">🔗 {job.applyMethod || 'portal'}</span>
                                        )}
                                    </td>
                                    <td>
                                        <span className={`platform-badge ${job.platform?.toLowerCase()}`}>
                                            {job.platform}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => onSelectJob?.(job)}
                                                className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold whitespace-nowrap"
                                            >
                                                Prepare CV
                                            </button>
                                            <a
                                                href={job.applyUrl || job.jobLink || job.job_link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="job-link"
                                            >
                                                Link →
                                            </a>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="pagination">
                <div className="pagination-left">
                    <span className="pagination-info">
                        Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total} jobs
                    </span>
                </div>

                <div className="pagination-center">
                    <button onClick={() => onPageChange(1)} disabled={page <= 1} title="First page">««</button>
                    <button onClick={() => onPageChange(page - 1)} disabled={page <= 1}>←</button>
                    {generatePageNumbers(page, totalPages).map((p, i) =>
                        p === '...' ? (
                            <span key={`dots-${i}`} className="pagination-dots">...</span>
                        ) : (
                            <button key={p} className={p === page ? 'active' : ''} onClick={() => onPageChange(p)}>{p}</button>
                        )
                    )}
                    <button onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>→</button>
                    <button onClick={() => onPageChange(totalPages)} disabled={page >= totalPages} title="Last page">»»</button>
                </div>

                <div className="pagination-right">
                    <label className="per-page-label">Per page:</label>
                    <select className="per-page-select" value={currentLimit} onChange={(e) => onLimitChange(parseInt(e.target.value, 10))}>
                        {LIMIT_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                </div>
            </div>
        </div>
    );
}

function generatePageNumbers(current, total) {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const pages = [1];
    if (current > 3) pages.push('...');
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (current < total - 2) pages.push('...');
    pages.push(total);
    return pages;
}
