import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Book, MessageCircle, FileText, ArrowRight, Video } from 'lucide-react';
import PageNav from './PageNav';
import Footer from '../Footer';

export default function HelpCenterPage() {
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') root.classList.add('dark');
        else root.classList.remove('dark');
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => window.scrollTo(0, 0), []);

    const categories = [
        { icon: <Book className="w-6 h-6 text-blue-500" />, title: "Getting Started", desc: "Learn how to set up your account, configure your profile, and start your first agent." },
        { icon: <FileText className="w-6 h-6 text-emerald-500" />, title: "Resume Tailoring", desc: "Understanding how the AI engine scores and adjusts your resume for ATS." },
        { icon: <Video className="w-6 h-6 text-purple-500" />, title: "Video Tutorials", desc: "Watch step-by-step guides on advanced filtering and platform connection." },
        { icon: <MessageCircle className="w-6 h-6 text-amber-500" />, title: "Billing & Accounts", desc: "Manage your subscription, upgrade tiers, and handle payment methods." }
    ];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#030308] font-sans selection:bg-blue-500/30 transition-colors duration-500">
            <PageNav theme={theme} setTheme={setTheme} />

            <main className="pt-24 pb-16 overflow-hidden relative">
                {/* Background Glows */}
                <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-blue-600/10 dark:bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />

                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-black uppercase tracking-widest mb-8"
                    >
                        Help Center
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6 tracking-tight"
                    >
                        How can we help you today?
                    </motion.h1>

                    {/* Search Bar */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="relative max-w-2xl mx-auto mt-10"
                    >
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-slate-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search articles, guides, and tutorials..."
                            className="block w-full pl-11 pr-4 py-4 rounded-xl md:rounded-2xl border-2 border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] text-slate-900 dark:text-white placeholder-slate-400 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 dark:focus:border-blue-500 transition-all font-medium text-sm sm:text-base outline-none shadow-xl shadow-slate-200/50 dark:shadow-none"
                        />
                    </motion.div>
                </div>

                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {categories.map((cat, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 * idx }}
                                className="group p-6 sm:p-8 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] hover:border-blue-500/30 dark:hover:border-blue-500/30 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/5 cursor-pointer"
                            >
                                <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-blue-50 dark:group-hover:bg-blue-500/10 transition-all duration-300">
                                    {cat.icon}
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                    {cat.title}
                                </h3>
                                <p className="text-sm text-slate-600 dark:text-gray-400 leading-relaxed font-medium mb-6">
                                    {cat.desc}
                                </p>
                                <div className="flex items-center gap-2 text-sm font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                                    Browse Articles <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    <div className="mt-16 text-center">
                        <p className="text-slate-600 dark:text-gray-400 font-medium">
                            Still can't find what you're looking for? <a href="#" className="text-blue-600 dark:text-blue-400 font-bold hover:underline">Contact Support</a>
                        </p>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
