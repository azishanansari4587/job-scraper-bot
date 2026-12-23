import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import StatsBar from './components/StatsBar';
import AdvancedFilters from './components/AdvancedFilters';
import JobTable from './components/JobTable';
import ResumeProfile from './components/ResumeProfile';
import ResumeManager from './components/ResumeManager';
import ResumeBuilder from './components/ResumeBuilder';
import MockInterview from './components/MockInterview';
import ScheduleManager from './components/ScheduleManager';
import ApplicationsManager from './components/ApplicationsManager';
import ApplicationModal from './components/ApplicationModal';
import SkillGapPage from './components/SkillGapPage';
import { fetchJobs, fetchStats, triggerScrape } from './services/api';
import { UserButton, useUser } from '@clerk/clerk-react';
import { Sun, Moon, Zap, Menu, X } from 'lucide-react';

export default function Dashboard() {
    const { user } = useUser();
    const [activeTab, setActiveTab] = useState(new URLSearchParams(window.location.search).get('tab') || 'jobs'); // 'jobs' | 'resume' | 'builder' | 'applications' ...
    const [jobs, setJobs] = useState([]);
    const [stats, setStats] = useState(null);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);
    const [statsLoading, setStatsLoading] = useState(true);
    const [scraping, setScraping] = useState(false);
    const [toast, setToast] = useState(null);
    const [selectedJob, setSelectedJob] = useState(null);

    // Mobile Drawer State
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const [filters, setFilters] = useState({
        page: 1, limit: 20, platform: '', keyword: '', location: '', sort: 'newest', dateRange: '',
        country: '', emirate: '', city: '', category: '', subCategory: '',
        salaryMin: '', salaryMax: '', experience: '', visaTag: '',
        hasEmail: false, hideHighScam: true, hideExperienced: true,
        walkIn: false, applyToday: false, hideAgency: false, minMatchScore: 0,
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
        <div className="flex flex-col md:flex-row min-h-screen bg-[var(--bg-primary)]">

            {/* --- MOBILE HEADER & FAB --- */}
            <div className="md:hidden flex items-center justify-between p-4 bg-[var(--bg-card)] border-b border-[var(--border-glass)] sticky top-0 z-40 shadow-sm">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                        <Zap size={16} className="fill-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-black text-slate-900 dark:text-white tracking-tight leading-tight">ScrapeMind</h1>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={toggleTheme}
                        className="theme-toggle-btn w-8 h-8 !rounded-lg"
                    >
                        {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                    </button>
                    <UserButton />
                    <button
                        onClick={() => setIsMobileMenuOpen(true)}
                        className="p-2 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20"
                    >
                        <Menu size={20} />
                    </button>
                </div>
            </div>

            {/* --- SIDEBAR (Desktop & Mobile Drawer) --- */}
            <AnimatePresence>
                {(isMobileMenuOpen || window.innerWidth >= 768) && (
                    <>
                        {/* Mobile Overlay */}
                        {isMobileMenuOpen && (
                            <motion.div
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                            />
                        )}

                        <motion.aside
                            initial={window.innerWidth < 768 ? { x: '-100%' } : false}
                            animate={{ x: 0 }}
                            exit={window.innerWidth < 768 ? { x: '-100%' } : {}}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className={`fixed md:sticky top-0 left-0 h-[100dvh] w-[300px] min-w-[300px] bg-[var(--bg-secondary)] border-r border-[var(--border-glass)] p-6 flex flex-col gap-6 overflow-y-auto z-50 shadow-2xl md:shadow-none`}
                        >
                            <div className="flex items-center justify-between md:mb-2">
                                {/* Branding Logo Area */}
                                <div className="brand px-2 flex items-center gap-3 border-none pb-0">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                                        <Zap size={20} className="fill-white" />
                                    </div>
                                    <div>
                                        <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">ScrapeMind</h1>
                                        <p className="text-[10px] uppercase tracking-widest font-bold text-blue-600 dark:text-blue-400">AI Agent</p>
                                    </div>
                                </div>

                                {/* Mobile Close Button */}
                                <button
                                    className="md:hidden p-2 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white bg-gray-100 dark:bg-white/5 rounded-full"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <div className="sidebar-nav pt-2">
                                <button className={`nav-btn ${activeTab === 'jobs' ? 'active' : ''}`} onClick={() => { setActiveTab('jobs'); setIsMobileMenuOpen(false); }}>
                                    💼 Job Listings
                                </button>
                                <button className={`nav-btn ${activeTab === 'applications' ? 'active' : ''}`} onClick={() => { setActiveTab('applications'); setIsMobileMenuOpen(false); }}>
                                    📬 Applications
                                </button>
                                <button className={`nav-btn ${activeTab === 'skillgap' ? 'active' : ''}`} onClick={() => { setActiveTab('skillgap'); setIsMobileMenuOpen(false); }}>
                                    📊 Skill Gap
                                </button>
                                <button className={`nav-btn ${activeTab === 'resume' ? 'active' : ''}`} onClick={() => { setActiveTab('resume'); setIsMobileMenuOpen(false); }}>
                                    📝 AI Resume Profile
                                </button>
                                <button className={`nav-btn ${activeTab === 'builder' ? 'active' : ''}`} onClick={() => { setActiveTab('builder'); setIsMobileMenuOpen(false); }}>
                                    🎨 AI Resume Builder
                                </button>
                                <button className={`nav-btn ${activeTab === 'static' ? 'active' : ''}`} onClick={() => { setActiveTab('static'); setIsMobileMenuOpen(false); }}>
                                    📑 Static PDFs
                                </button>
                                <button className={`nav-btn ${activeTab === 'schedules' ? 'active' : ''}`} onClick={() => { setActiveTab('schedules'); setIsMobileMenuOpen(false); }}>
                                    ⏰ Schedules
                                </button>
                                <button className={`nav-btn ${activeTab === 'interview' ? 'active' : ''}`} onClick={() => { setActiveTab('interview'); setIsMobileMenuOpen(false); }}>
                                    🎙️ Mock Interview
                                </button>
                            </div>

                            <hr className="nav-divider my-2" />

                            {activeTab === 'jobs' && (
                                <AdvancedFilters filters={filters} setFilters={setFilters} stats={stats} onScrape={(opts) => { handleScrape(opts); setIsMobileMenuOpen(false); }} scraping={scraping} />
                            )}
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>

            {/* --- MAIN CONTENT --- */}
            <main className="flex-1 w-full min-w-0 p-4 md:p-6 lg:p-8 relative min-h-[100dvh]">
                {/* Top-right user info bar (Desktop only, mobile moved to header) */}
                <div className="hidden md:flex justify-end items-center gap-4 mb-6">
                    <div className="flex flex-col items-end mr-2">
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
                    <div className="w-full max-w-full overflow-x-hidden">
                        <div className="page-header flex-col md:flex-row items-start md:items-center gap-4 mb-6">
                            <div>
                                <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
                                    {getGreeting()}, {user?.firstName || 'User'} 👋
                                </h2>
                                <p className="subtitle text-sm text-slate-500 dark:text-gray-400 mt-2 flex flex-wrap items-center gap-2">
                                    Welcome to your Job Dashboard!
                                    {user?.primaryEmailAddress?.emailAddress && (
                                        <span className="inline-block px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold font-mono">
                                            {user.primaryEmailAddress.emailAddress}
                                        </span>
                                    )}
                                </p>
                            </div>
                            <div className="header-actions w-full md:w-auto mt-2 md:mt-0">
                                <button className="btn btn-ghost w-full md:w-auto justify-center" onClick={() => { loadJobs(); loadStats(); }}>🔄 Refresh</button>
                            </div>
                        </div>
                        <StatsBar stats={stats} loading={statsLoading} />

                        {/* Walk-ins Strip */}
                        {jobs.some((j) => j.walkIn) && (
                            <div className="mb-5 p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/25">
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="text-xs font-black uppercase tracking-widest text-cyan-400">
                                        🚶 UAE Walk-In Interviews ({jobs.filter((j) => j.walkIn).length})
                                    </h3>
                                </div>
                                <div className="flex gap-3 overflow-x-auto pb-1 custom-scrollbar">
                                    {jobs.filter((j) => j.walkIn).map((wj) => (
                                        <div
                                            key={`walkin-${wj.id}`}
                                            onClick={() => setSelectedJob(wj)}
                                            className="min-w-[260px] max-w-[320px] shrink-0 p-3 rounded-xl bg-[var(--bg-card)] border border-cyan-500/20 cursor-pointer hover:border-cyan-400 transition-colors"
                                        >
                                            <div className="font-bold text-xs truncate">{wj.title}</div>
                                            <div className="text-[11px] text-gray-400 truncate">🏢 {wj.company || 'Unknown'} · {wj.emirate || wj.location || 'UAE'}</div>
                                            {wj.walkInDetails && (
                                                <div className="text-[11px] text-cyan-300 mt-1 line-clamp-2">{wj.walkInDetails}</div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="w-full overflow-x-auto pb-4 custom-scrollbar">
                            <JobTable jobs={jobs} loading={loading} pagination={pagination} onPageChange={handlePageChange} onLimitChange={handleLimitChange} currentLimit={filters.limit} onSelectJob={setSelectedJob} />
                        </div>
                    </div>
                )}

                {activeTab === 'applications' && <ApplicationsManager showToast={showToast} />}
                {activeTab === 'skillgap' && <SkillGapPage showToast={showToast} />}
                {activeTab === 'resume' && <ResumeProfile showToast={showToast} />}
                {activeTab === 'builder' && <ResumeBuilder showToast={showToast} />}
                {activeTab === 'static' && <ResumeManager showToast={showToast} />}
                {activeTab === 'schedules' && <ScheduleManager showToast={showToast} />}
                {activeTab === 'interview' && <MockInterview showToast={showToast} />}
            </main>

            {/* --- JOB DETAIL & APPLICATION MODAL --- */}
            {selectedJob && (
                <ApplicationModal
                    job={selectedJob}
                    onClose={() => setSelectedJob(null)}
                    showToast={showToast}
                    onUpdated={() => { loadJobs(); loadStats(); }}
                />
            )}

            {/* --- GLOBAL TOAST --- */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, x: '-50%' }}
                        animate={{ opacity: 1, y: 0, x: '-50%' }}
                        exit={{ opacity: 0, y: 20, x: '-50%' }}
                        className="fixed bottom-6 left-1/2 z-[100] bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-6 py-3 rounded-full shadow-2xl font-medium text-sm border border-gray-700 dark:border-gray-200 flex items-center gap-3"
                    >
                        {toast}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
