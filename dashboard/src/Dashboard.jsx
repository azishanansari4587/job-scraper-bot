import React, { useState, useEffect, useCallback } from 'react';
import StatsBar from './components/StatsBar';
import Filters from './components/Filters';
import JobTable from './components/JobTable';
import ResumeProfile from './components/ResumeProfile';
import ResumeManager from './components/ResumeManager';
import ScheduleManager from './components/ScheduleManager';
import { fetchJobs, fetchStats, triggerScrape } from './services/api';
import { UserButton, useUser } from '@clerk/clerk-react';
import { Sun, Moon, Zap } from 'lucide-react';

export default function Dashboard() {
    const { user } = useUser();
    const [activeTab, setActiveTab] = useState('jobs'); // 'jobs' | 'resume'
    const [jobs, setJobs] = useState([]);
    const [stats, setStats] = useState(null);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);
    const [statsLoading, setStatsLoading] = useState(true);
    const [scraping, setScraping] = useState(false);
    const [toast, setToast] = useState(null);
    const [filters, setFilters] = useState({
        page: 1, limit: 20, platform: '', keyword: '', location: '', sort: 'newest', dateRange: '',
    });

    // Theme toggle (synced with Navbar via localStorage)
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

    // Time-based Greetings
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 17) return 'Good Afternoon';
        return 'Good Evening';
    };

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
            const timer = setTimeout(() => { loadJobs(); }, 300);
            return () => clearTimeout(timer);
        }
    }, [loadJobs, activeTab]);

    useEffect(() => {
        if (activeTab === 'jobs') { loadStats(); }
    }, [activeTab]);

    const handleScrape = async (customOptions) => {
        if (customOptions?.isCustom) {
            if (customOptions.error) {
                showToast('❌ Custom scrape failed. Check the URL and try again.');
            } else {
                showToast(`✅ ${customOptions.message}`);
                if (activeTab === 'jobs') { loadJobs(); loadStats(); }
            }
            return;
        }

        setScraping(true); showToast('🚀 Scraping started...');
        try {
            const result = await triggerScrape({
                keyword: filters.keyword || undefined, location: filters.location || undefined, platform: filters.platform || undefined,
            });
            showToast(`✅ ${result.message}`);
            if (activeTab === 'jobs') { loadJobs(); loadStats(); }
        } catch (err) {
            showToast('❌ Scraping failed. Check the server logs.');
        } finally {
            setScraping(false);
        }
    };

    const handlePageChange = (newPage) => setFilters((prev) => ({ ...prev, page: newPage }));
    const handleLimitChange = (newLimit) => setFilters((prev) => ({ ...prev, limit: newLimit, page: 1 }));

    const showToast = (message) => {
        setToast(message); setTimeout(() => setToast(null), 4000);
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            <aside style={{ width: '300px', minWidth: '300px', background: 'var(--bg-secondary)', borderRight: '1px solid var(--border-glass)', padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: '24px', position: 'fixed', top: 0, left: 0, bottom: 0, overflowY: 'auto', zIndex: 10 }}>
                {/* Branding Logo Area */}
                <div className="brand mb-6 px-2 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                        <Zap size={20} className="fill-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">ScrapeMind</h1>
                        <p className="text-[10px] uppercase tracking-widest font-bold text-blue-600 dark:text-blue-400">AI Agent</p>
                    </div>
                </div>

                <div className="sidebar-nav pt-2">
                    <button className={`nav-btn ${activeTab === 'jobs' ? 'active' : ''}`} onClick={() => setActiveTab('jobs')}>
                        💼 Job Listings
                    </button>
                    <button className={`nav-btn ${activeTab === 'resume' ? 'active' : ''}`} onClick={() => setActiveTab('resume')}>
                        📝 AI Resume Profile
                    </button>
                    <button className={`nav-btn ${activeTab === 'static' ? 'active' : ''}`} onClick={() => setActiveTab('static')}>
                        📑 Static PDFs
                    </button>
                    <button className={`nav-btn ${activeTab === 'schedules' ? 'active' : ''}`} onClick={() => setActiveTab('schedules')}>
                        ⏰ Schedules
                    </button>
                </div>

                <hr className="nav-divider" />

                {activeTab === 'jobs' && (
                    <Filters filters={filters} setFilters={setFilters} stats={stats} onScrape={handleScrape} scraping={scraping} />
                )}
            </aside>

            <main style={{ marginLeft: '300px', padding: '24px 28px', minHeight: '100vh', position: 'relative', flex: 1 }}>
                {/* Top-right user info bar */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
                    <div className="hidden md:flex flex-col items-end mr-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">{user?.fullName || 'User'}</span>
                        <span className="text-xs text-slate-500 dark:text-gray-400">{user?.primaryEmailAddress?.emailAddress}</span>
                    </div>
                    <button
                        onClick={toggleTheme}
                        className="theme-toggle-btn"
                        title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                    >
                        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                    <UserButton />
                </div>

                {/* Dashboard Content */}
                {activeTab === 'jobs' && (
                    <>
                        <div className="page-header">
                            <div>
                                <h2 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                                    {getGreeting()}, {user?.firstName || 'User'} 👋
                                </h2>
                                <p className="subtitle text-sm text-slate-500 dark:text-gray-400 mt-2 flex items-center gap-2">
                                    Welcome to your Job Dashboard!
                                    {user?.primaryEmailAddress?.emailAddress && (
                                        <span className="inline-block px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold font-mono">
                                            {user.primaryEmailAddress.emailAddress}
                                        </span>
                                    )}
                                </p>
                            </div>
                            <div className="header-actions">
                                <button className="btn btn-ghost" onClick={() => { loadJobs(); loadStats(); }}>🔄 Refresh</button>
                            </div>
                        </div>
                        <StatsBar stats={stats} loading={statsLoading} />
                        <JobTable jobs={jobs} loading={loading} pagination={pagination} onPageChange={handlePageChange} onLimitChange={handleLimitChange} currentLimit={filters.limit} />
                    </>
                )}

                {activeTab === 'resume' && <ResumeProfile showToast={showToast} />}
                {activeTab === 'static' && <ResumeManager showToast={showToast} />}
                {activeTab === 'schedules' && <ScheduleManager showToast={showToast} />}
            </main>

            {toast && <div className="toast">{toast}</div>}
        </div>
    );
}
