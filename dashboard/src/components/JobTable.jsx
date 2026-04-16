import React from 'react';

const LIMIT_OPTIONS = [10, 20, 50, 100];

export default function JobTable({ jobs, loading, pagination, onPageChange, onLimitChange, currentLimit }) {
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
                    <p>No jobs found. Try adjusting your filters or run the scraper!</p>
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
                            <th>Email</th>
                            <th>Location</th>
                            <th>Salary</th>
                            <th>Platform</th>
                            <th>Posted</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {jobs.map((job, index) => (
                            <tr key={job.id}>
                                <td style={{ color: 'var(--text-muted)' }}>
                                    {(page - 1) * limit + index + 1}
                                </td>
                                <td>
                                    <div className="job-title">{job.title}</div>
                                    <div className="job-company">🏢 {job.company || 'Unknown'}</div>
                                </td>
                                <td>
                                    {job.email
                                        ? <a href={`mailto:${job.email}`} style={{ color: 'var(--accent)', textDecoration: 'none', fontSize: '12px', fontWeight: 500 }} title={job.email}>📧 {job.email.length > 22 ? job.email.slice(0, 22) + '…' : job.email}</a>
                                        : <span style={{ color: 'var(--text-muted)' }}>—</span>
                                    }
                                </td>
                                <td>
                                    <div className="job-location">📍 {job.location || 'Remote'}</div>
                                </td>
                                <td>
                                    {job.salaryRange
                                        ? <span className="job-salary">💰 {job.salaryRange}</span>
                                        : <span style={{ color: 'var(--text-muted)' }}>—</span>
                                    }
                                </td>
                                <td>
                                    <span className={`platform-badge ${job.platform?.toLowerCase()}`}>
                                        {job.platform}
                                    </span>
                                </td>
                                <td>
                                    <span className="job-posted">
                                        {formatTimeAgo(job.createdAt || job.created_at)}
                                    </span>
                                </td>
                                <td>
                                    <a
                                        href={job.jobLink || job.job_link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="job-link"
                                    >
                                        Apply →
                                    </a>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination Bar */}
            <div className="pagination">
                <div className="pagination-left">
                    <span className="pagination-info">
                        Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total} jobs
                    </span>
                </div>

                <div className="pagination-center">
                    <button
                        onClick={() => onPageChange(1)}
                        disabled={page <= 1}
                        title="First page"
                    >
                        ««
                    </button>
                    <button
                        onClick={() => onPageChange(page - 1)}
                        disabled={page <= 1}
                    >
                        ←
                    </button>

                    {generatePageNumbers(page, totalPages).map((p, i) =>
                        p === '...' ? (
                            <span key={`dots-${i}`} className="pagination-dots">...</span>
                        ) : (
                            <button
                                key={p}
                                className={p === page ? 'active' : ''}
                                onClick={() => onPageChange(p)}
                            >
                                {p}
                            </button>
                        )
                    )}

                    <button
                        onClick={() => onPageChange(page + 1)}
                        disabled={page >= totalPages}
                    >
                        →
                    </button>
                    <button
                        onClick={() => onPageChange(totalPages)}
                        disabled={page >= totalPages}
                        title="Last page"
                    >
                        »»
                    </button>
                </div>

                <div className="pagination-right">
                    <label className="per-page-label">Per page:</label>
                    <select
                        className="per-page-select"
                        value={currentLimit}
                        onChange={(e) => onLimitChange(parseInt(e.target.value))}
                    >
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
    if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages = [1];
    if (current > 3) pages.push('...');

    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    for (let i = start; i <= end; i++) {
        pages.push(i);
    }

    if (current < total - 2) pages.push('...');
    pages.push(total);

    return pages;
}

function formatTimeAgo(dateStr) {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}
