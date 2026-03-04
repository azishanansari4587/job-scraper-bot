import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Building, Activity, Zap, Shield, ArrowRight } from 'lucide-react';
import PageNav from './PageNav';
import Footer from '../Footer';

const platforms = [
    { name: "LinkedIn", status: "Active", type: "Jobs & Networking", icon: "in", color: "blue", desc: "Automated scraping of jobs, company insights, and 'Easy Apply' sequences." },
    { name: "Indeed", status: "Active", type: "Job Board", icon: "id", color: "indigo", desc: "High-volume scraping and one-click applications with tailored resumes." },
    { name: "Glassdoor", status: "Active", type: "Company Reviews", icon: "gd", color: "emerald", desc: "Extract salary data, company reviews, and job listings simultaneously." },
    { name: "Wellfound (AngelList)", status: "Active", type: "Startup Jobs", icon: "wf", color: "slate", desc: "Direct access to startup roles, founder profiles, and funding data." },
    { name: "Otta", status: "Active", type: "Curated Tech Roles", icon: "ot", color: "purple", desc: "Scrape highly-curated tech roles with strict salary transparency filters." },
    { name: "ZipRecruiter", status: "Beta", type: "Job Aggregator", icon: "zp", color: "emerald", desc: "Broad aggregation across thousands of smaller job boards." },
    { name: "Y Combinator", status: "Beta", type: "Startup Jobs", icon: "yc", color: "orange", desc: "Scrape roles directly from the YC startup directory." },
    { name: "Custom URL", status: "Active", type: "Any Website", icon: "🌐", color: "pink", desc: "Input any company's career page URL and our heuristic engine will extract jobs." }
];

export default function IntegrationsPage() {
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') root.classList.add('dark');
        else root.classList.remove('dark');
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => window.scrollTo(0, 0), []);

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#030308] font-sans selection:bg-emerald-500/30 transition-colors duration-500">
            <PageNav theme={theme} setTheme={setTheme} />

            <main className="pt-24 pb-16 overflow-hidden relative">
                {/* Background Glows */}
                <div className="absolute top-0 right-1/4 w-[400px] h-[400px] bg-emerald-600/10 dark:bg-emerald-600/5 blur-[120px] rounded-full pointer-events-none" />
                <div className="absolute bottom-1/4 left-1/4 w-[500px] h-[500px] bg-blue-600/10 dark:bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-black uppercase tracking-widest mb-8"
                    >
                        Integrations
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white mb-6 tracking-tight"
                    >
                        Connect to the <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600">World's Best Platforms</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-lg md:text-xl text-slate-600 dark:text-gray-400 max-w-2xl mx-auto font-medium mb-16"
                    >
                        ScrapeMind seamlessly integrates with the top job boards and career sites, giving your AI agent maximum reach and visibility.
                    </motion.p>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 mb-20">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {platforms.map((platform, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 * idx }}
                                className="group relative p-6 sm:p-8 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] hover:border-emerald-500/30 dark:hover:border-emerald-500/30 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/5 hover:-translate-y-1 overflow-hidden"
                            >
                                <div className={`absolute inset-0 bg-gradient-to-br from-${platform.color}-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />

                                <div className="relative z-10 flex items-center justify-between mb-6">
                                    <div className={`w-14 h-14 rounded-2xl bg-${platform.color}-100 dark:bg-${platform.color}-500/10 text-${platform.color}-600 dark:text-${platform.color}-400 flex items-center justify-center text-xl font-black shadow-inner`}>
                                        {platform.icon}
                                    </div>
                                    <div className={`px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-full border ${platform.status === 'Active'
                                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                                            : 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20'
                                        }`}>
                                        <span className="relative flex items-center gap-1.5">
                                            {platform.status === 'Active' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                                            {platform.status}
                                        </span>
                                    </div>
                                </div>

                                <div className="relative z-10">
                                    <div className="text-xs font-bold text-slate-400 dark:text-gray-500 uppercase tracking-wider mb-2">{platform.type}</div>
                                    <h3 className="text-xl font-black text-slate-900 dark:text-white mb-3">{platform.name}</h3>
                                    <p className="text-sm text-slate-600 dark:text-gray-400 leading-relaxed font-medium">
                                        {platform.desc}
                                    </p>
                                </div>

                                <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-0 -translate-x-2">
                                    <ArrowRight className={`w-5 h-5 text-${platform.color}-500`} />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Integration Trust Banner */}
                <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
                    <div className="p-8 sm:p-10 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-8 sm:gap-12 relative overflow-hidden">
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
                        <div className="absolute -left-20 -top-20 w-64 h-64 bg-emerald-500/20 blur-[100px] rounded-full pointer-events-none" />

                        <div className="relative z-10 text-center sm:text-left">
                            <h3 className="text-2xl font-black text-white mb-2 tracking-tight">Enterprise-Grade Security</h3>
                            <p className="text-slate-400 text-sm">We use military-grade encryption and proxy rotation to keep your connected accounts 100% safe and untraceable.</p>
                        </div>
                        <div className="relative z-10 flex gap-4">
                            <div className="flex flex-col items-center gap-2">
                                <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md border border-white/20"><Shield className="w-5 h-5 text-emerald-400" /></div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Secure</span>
                            </div>
                            <div className="flex flex-col items-center gap-2">
                                <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md border border-white/20"><Activity className="w-5 h-5 text-blue-400" /></div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">99.9% Uptime</span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
