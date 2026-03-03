import React from 'react';

export default function StatsBar({ stats, loading }) {
    if (loading) {
        return (
            <div className="stats-bar">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="stat-card purple" style={{ opacity: 0.5 }}>
                        <div className="stat-icon">⏳</div>
                        <div className="stat-value">—</div>
                        <div className="stat-label">Loading...</div>
                    </div>
                ))}
            </div>
        );
    }

    const { totalJobs = 0, todayCount = 0, platforms = [], lastScrape } = stats || {};

    return (
        <div className="stats-bar">
            <div className="stat-card purple">
                <div className="stat-icon">📊</div>
                <div className="stat-value">{totalJobs.toLocaleString()}</div>
                <div className="stat-label">Total Jobs</div>
            </div>
            <div className="stat-card green">
                <div className="stat-icon">🆕</div>
                <div className="stat-value">{todayCount}</div>
                <div className="stat-label">Added Today</div>
            </div>
            <div className="stat-card orange">
                <div className="stat-icon">🌐</div>
                <div className="stat-value">{platforms.length}</div>
                <div className="stat-label">Platforms</div>
            </div>
            <div className="stat-card cyan">
                <div className="stat-icon">⏰</div>
                <div className="stat-value" style={{ fontSize: '14px' }}>
                    {lastScrape
                        ? `${lastScrape.platform} • ${lastScrape.status === 'success' ? '✅' : lastScrape.status === 'failed' ? '❌' : '⏳'}`
                        : 'No scrapes yet'}
                </div>
                <div className="stat-label">Last Scrape</div>
            </div>
        </div>
    );
}
