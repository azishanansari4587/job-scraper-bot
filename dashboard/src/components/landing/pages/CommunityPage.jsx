import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Github, Twitter, MessageSquare, ArrowRight, Heart } from 'lucide-react';
import PageNav from './PageNav';
import Footer from '../Footer';

export default function CommunityPage() {
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') root.classList.add('dark');
        else root.classList.remove('dark');
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => window.scrollTo(0, 0), []);

    const communities = [
        {
            icon: <MessageSquare className="w-8 h-8" />,
            title: "Discord Server",
            desc: "Join 5,000+ developers and job seekers. Get live help, share tips, and showcase your success stories.",
            color: "indigo",
            linkText: "Join Discord"
        },
        {
            icon: <Github className="w-8 h-8" />,
            title: "GitHub Repository",
            desc: "Contribute to our open-source AI engine, report bugs, or request new features directly on GitHub.",
            color: "slate",
            linkText: "View on GitHub"
        },
        {
            icon: <Twitter className="w-8 h-8" />,
            title: "Twitter Updates",
            desc: "Follow us for the latest product updates, career advice, and AI tool drops.",
            color: "sky",
            linkText: "Follow @ScrapeMind"
        }
    ];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#030308] font-sans selection:bg-pink-500/30 transition-colors duration-500">
            <PageNav theme={theme} setTheme={setTheme} />

            <main className="pt-24 pb-16 overflow-hidden relative">
                {/* Background Glows */}
                <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-pink-600/10 dark:bg-pink-600/5 blur-[120px] rounded-full pointer-events-none" />
                <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-indigo-600/10 dark:bg-indigo-600/5 blur-[120px] rounded-full pointer-events-none" />

                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-600 dark:text-pink-400 text-xs font-black uppercase tracking-widest mb-8"
                    >
                        Community
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6 tracking-tight flex items-center justify-center gap-4 flex-wrap"
                    >
                        Build the future of work <Heart className="w-10 h-10 text-pink-500 fill-pink-500 animate-pulse" />
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-lg text-slate-600 dark:text-gray-400 max-w-2xl mx-auto font-medium"
                    >
                        Whether you want to contribute code or just chat with other users finding jobs on autopilot, there's a place for you here.
                    </motion.p>
                </div>

                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 mb-20">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {communities.map((item, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 * idx }}
                                className={`group p-8 rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] hover:border-${item.color}-500/30 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-${item.color}-500/10 flex flex-col items-center text-center`}
                            >
                                <div className={`w-20 h-20 rounded-2xl bg-${item.color}-50 dark:bg-${item.color}-500/10 text-${item.color}-500 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                                    {item.icon}
                                </div>
                                <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-4">{item.title}</h3>
                                <p className="text-slate-600 dark:text-gray-400 font-medium leading-relaxed mb-8 flex-1">
                                    {item.desc}
                                </p>
                                <button className={`px-6 py-3 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-900 dark:text-white font-bold text-sm group-hover:bg-${item.color}-500 group-hover:text-white transition-colors duration-300 flex items-center gap-2`}>
                                    {item.linkText} <ArrowRight className="w-4 h-4" />
                                </button>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
