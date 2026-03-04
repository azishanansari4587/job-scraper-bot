import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GitCommit, Sparkles, Bug, Zap, Star, Shield } from 'lucide-react';
import PageNav from './PageNav';
import Footer from '../Footer';

const releases = [
    {
        version: "v2.0.0",
        date: "March 2026",
        title: "The Agentic Era",
        type: "major",
        changes: [
            { icon: <Sparkles className="w-4 h-4 text-purple-500" />, text: "Introduced Custom Website Scraper with heuristic DOM analysis." },
            { icon: <Zap className="w-4 h-4 text-amber-500" />, text: "Upgraded AI matching engine to GPT-4o for 2x faster resume tailoring." },
            { icon: <Star className="w-4 h-4 text-emerald-500" />, text: "Added dedicated landing page for premium user onboarding." }
        ]
    },
    {
        version: "v1.5.2",
        date: "February 2026",
        title: "Stealth Mode Engaged",
        type: "minor",
        changes: [
            { icon: <Shield className="w-4 h-4 text-blue-500" />, text: "Integrated Playwright Stealth Plugin to bypass advanced Cloudflare protections on job boards." },
            { icon: <Bug className="w-4 h-4 text-red-500" />, text: "Fixed a bug where LinkedIn Easy Apply would occasionally hang on multi-step forms." },
            { icon: <Zap className="w-4 h-4 text-amber-500" />, text: "Optimized database queries in Dashboard, reducing load times by 40%." }
        ]
    },
    {
        version: "v1.0.0",
        date: "January 2026",
        title: "Hello World",
        type: "major",
        changes: [
            { icon: <Star className="w-4 h-4 text-emerald-500" />, text: "Initial public release of ScrapeMind AI." },
            { icon: <Star className="w-4 h-4 text-emerald-500" />, text: "Basic scraping support for LinkedIn and Indeed." },
            { icon: <Star className="w-4 h-4 text-emerald-500" />, text: "Simple filtering and keyword matching." }
        ]
    }
];

export default function ChangelogPage() {
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') root.classList.add('dark');
        else root.classList.remove('dark');
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => window.scrollTo(0, 0), []);

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#030308] font-sans selection:bg-amber-500/30 transition-colors duration-500">
            <PageNav theme={theme} setTheme={setTheme} />

            <main className="pt-24 pb-16 overflow-hidden relative">
                <div className="absolute top-0 right-1/4 w-[400px] h-[400px] bg-amber-600/10 dark:bg-amber-600/5 blur-[120px] rounded-full pointer-events-none" />

                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-black uppercase tracking-widest mb-8"
                    >
                        Changelog
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6 tracking-tight"
                    >
                        See what's new in <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-orange-600">ScrapeMind</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-lg text-slate-600 dark:text-gray-400 mx-auto font-medium"
                    >
                        We push updates frequently. Here's a record of all the magic we've been shipping.
                    </motion.p>
                </div>

                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="relative border-l-2 border-slate-200 dark:border-white/10 ml-4 sm:ml-8 pl-8 sm:pl-12 pb-8">
                        {releases.map((release, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 * idx }}
                                className="relative mb-16 last:mb-0"
                            >
                                {/* Timeline Node */}
                                <div className={`absolute -left-[43px] sm:-left-[59px] top-1 w-5 h-5 rounded-full border-4 border-slate-50 dark:border-[#030308] ${release.type === 'major' ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-600'}`} />

                                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-4">
                                    <h2 className="text-2xl font-black text-slate-900 dark:text-white">{release.version}</h2>
                                    <div className="hidden sm:block w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                                    <span className="text-sm font-bold text-slate-400 dark:text-gray-500 uppercase tracking-wider">{release.date}</span>
                                </div>

                                <div className="p-6 sm:p-8 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] shadow-xl shadow-slate-200/50 dark:shadow-none">
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 border-b border-slate-100 dark:border-white/5 pb-4">
                                        {release.title}
                                    </h3>
                                    <ul className="space-y-4">
                                        {release.changes.map((change, i) => (
                                            <li key={i} className="flex items-start gap-4">
                                                <div className="p-2 rounded-lg bg-slate-50 dark:bg-white/5 shrink-0 mt-0.5 border border-slate-100 dark:border-white/5">
                                                    {change.icon}
                                                </div>
                                                <p className="text-sm sm:text-base text-slate-600 dark:text-gray-400 leading-relaxed font-medium">
                                                    {change.text}
                                                </p>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
