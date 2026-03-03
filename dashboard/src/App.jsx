import React, { useState, useEffect, useCallback } from 'react';
import StatsBar from './components/StatsBar';
import Filters from './components/Filters';
import JobTable from './components/JobTable';
import ResumeProfile from './components/ResumeProfile';
import ResumeManager from './components/ResumeManager';
import { fetchJobs, fetchStats, triggerScrape } from './services/api';

export default function App() {
    const [activeTab, setActiveTab] = useState('jobs'); // 'jobs' | 'resume'
    const [jobs, setJobs] = useState([]);
    const [stats, setStats] = useState(null);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);
    const [statsLoading, setStatsLoading] = useState(true);
    const [scraping, setScraping] = useState(false);
    const [toast, setToast] = useState(null);
    const [filters, setFilters] = useState({
        page: 1,
        limit: 20,
        platform: '',
        keyword: '',
        location: '',
        sort: 'newest',
        dateRange: '',
    });

    // Debounced fetch
    const loadJobs = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetchJobs(filters);
            setJobs(res.data || []);
            setPagination(res.pagination || {});
        } catch (err) {
            console.error('Failed to fetch jobs:', err);
            showToast('❌ Failed to load jobs');
        } finally {
            setLoading(false);
        }
    }, [filters]);

    const loadStats = async () => {
        setStatsLoading(true);
        try {
            const res = await fetchStats();
            setStats(res.data || {});
        } catch (err) {
            console.error('Failed to fetch stats:', err);
        } finally {
            setStatsLoading(false);
        }
    };

    useEffect(() => {
        if (activeTab === 'jobs') {
            const timer = setTimeout(() => {
                loadJobs();
            }, 300); // debounce typing
            return () => clearTimeout(timer);
        }
    }, [loadJobs, activeTab]);

    useEffect(() => {
        if (activeTab === 'jobs') {
            loadStats();
        }
    }, [activeTab]);

    const handleScrape = async () => {
        setScraping(true);
        showToast('🚀 Scraping started...');
        try {
            const result = await triggerScrape({
                keyword: filters.keyword || undefined,
                location: filters.location || undefined,
                platform: filters.platform || undefined,
            });
            showToast(`✅ ${result.message}`);
            // Refresh
            if (activeTab === 'jobs') {
                loadJobs();
                loadStats();
            }
        } catch (err) {
            showToast('❌ Scraping failed. Check the server logs.');
        } finally {
            setScraping(false);
        }
    };

    const handlePageChange = (newPage) => {
        setFilters((prev) => ({ ...prev, page: newPage }));
    };

    const handleLimitChange = (newLimit) => {
        setFilters((prev) => ({ ...prev, limit: newLimit, page: 1 }));
    };

    const showToast = (message) => {
        setToast(message);
        setTimeout(() => setToast(null), 4000);
    };

    return (
        <div className="app">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-nav">
                    <button
                        className={`nav-btn ${activeTab === 'jobs' ? 'active' : ''}`}
                        onClick={() => setActiveTab('jobs')}
                    >
                        💼 Job Listings
                    </button>
                    <button
                        className={`nav-btn ${activeTab === 'resume' ? 'active' : ''}`}
                        onClick={() => setActiveTab('resume')}
                    >
                        📝 AI Resume Profile
                    </button>
                    <button
                        className={`nav-btn ${activeTab === 'static' ? 'active' : ''}`}
                        onClick={() => setActiveTab('static')}
                    >
                        📑 Static PDFs
                    </button>
                </div>

                <hr className="nav-divider" />

                {activeTab === 'jobs' && (
                    <Filters
                        filters={filters}
                        setFilters={setFilters}
                        stats={stats}
                        onScrape={handleScrape}
                        scraping={scraping}
                    />
                )}
            </aside>

            {/* Main Content */}
            <main className="main-content">
                {activeTab === 'jobs' && (
                    <>
                        <div className="page-header">
                            <div>
                                <h2>📋 Job Dashboard</h2>
                                <p className="subtitle">
                                    Real-time scraped jobs from LinkedIn, Indeed, Internshala & Wellfound
                                </p>
                            </div>
                            <div className="header-actions">
                                <button className="btn btn-ghost" onClick={() => { loadJobs(); loadStats(); }}>
                                    🔄 Refresh
                                </button>
                            </div>
                        </div>

                        <StatsBar stats={stats} loading={statsLoading} />

                        <JobTable
                            jobs={jobs}
                            loading={loading}
                            pagination={pagination}
                            onPageChange={handlePageChange}
                            onLimitChange={handleLimitChange}
                            currentLimit={filters.limit}
                        />
                    </>
                )}

                {activeTab === 'resume' && (
                    <ResumeProfile showToast={showToast} />
                )}

                {activeTab === 'static' && (
                    <ResumeManager showToast={showToast} />
                )}
            </main>

            {/* Toast */}
            {toast && <div className="toast">{toast}</div>}
        </div>
    );
}
