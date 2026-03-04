import React, { useState, useEffect } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { FileText, Calendar, Shield, ArrowLeft } from 'lucide-react';
import PageNav from './PageNav';
import Footer from '../Footer';

export default function LegalPage({ title, date, children }) {
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
    
    // Reading Progress Bar Logic
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001
    });

    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') root.classList.add('dark');
        else root.classList.remove('dark');
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => window.scrollTo(0, 0), []);

    return (
        <div className="min-h-screen bg-[#f8fafc] dark:bg-[#050508] font-sans selection:bg-blue-500/30 transition-colors duration-500">
            {/* Reading Progress Bar */}
            <motion.div 
                className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 to-cyan-500 origin-left z-[100]" 
                style={{ scaleX }} 
            />

            <PageNav theme={theme} setTheme={setTheme} />

            <main className="pt-32 pb-24 overflow-hidden relative">
                {/* Background Aesthetics - Modern Mesh & Grid */}
                <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b from-blue-500/10 to-transparent dark:from-blue-600/5 blur-[120px]" />
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
                    <div className="absolute inset-0 dark:bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
                </div>

                <div className="max-w-4xl mx-auto px-6 relative z-10">
                    {/* Header Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="text-center mb-20"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/5 dark:bg-blue-400/5 border border-blue-200 dark:border-blue-500/20 text-blue-600 dark:text-blue-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-8 shadow-sm">
                            <Shield size={12} className="animate-pulse" /> Document Policy
                        </div>
                        
                        <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 dark:text-white mb-8 tracking-tight leading-[1.1]">
                            {title}
                        </h1>

                        <div className="flex justify-center items-center gap-6 text-sm font-medium text-slate-500 dark:text-gray-500">
                            <div className="flex items-center gap-2 bg-white dark:bg-white/5 px-4 py-2 rounded-xl border border-slate-200 dark:border-white/5 shadow-sm">
                                <Calendar size={15} className="text-blue-500" /> 
                                <span>Updated: <span className="text-slate-900 dark:text-gray-300">{date}</span></span>
                            </div>
                            <div className="flex items-center gap-2 bg-white dark:bg-white/5 px-4 py-2 rounded-xl border border-slate-200 dark:border-white/5 shadow-sm">
                                <FileText size={15} className="text-blue-500" />
                                <span className="text-slate-900 dark:text-gray-300">Official Release</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Content Area with Premium Glassmorphism */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                        className="relative group"
                    >
                        {/* Decorative glow behind card */}
                        <div className="absolute -inset-px bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-[32px] blur-sm opacity-0 group-hover:opacity-100 transition duration-500" />
                        
                        <div className="relative bg-white/70 dark:bg-[#0a0a0f]/80 backdrop-blur-xl border border-slate-200 dark:border-white/10 p-8 md:p-16 rounded-[32px] shadow-2xl shadow-blue-500/5">
                            <article className="prose prose-lg prose-slate dark:prose-invert 
                                max-w-none
                                prose-headings:font-extrabold prose-headings:tracking-tight
                                prose-h2:text-3xl prose-h2:mb-6 prose-h2:mt-12
                                prose-p:text-slate-600 dark:prose-p:text-gray-400 prose-p:leading-[1.8]
                                prose-strong:text-slate-900 dark:prose-strong:text-white
                                prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-a:no-underline hover:prose-a:underline
                                prose-ul:list-disc prose-ul:pl-6
                                prose-li:marker:text-blue-500
                            ">
                                {children}
                            </article>
                        </div>
                    </motion.div>

                    {/* Back to Top / Action Button */}
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8 }}
                        className="mt-16 text-center"
                    >
                        <button 
                            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-black font-bold text-sm hover:scale-105 transition-transform active:scale-95 shadow-xl"
                        >
                            <ArrowLeft size={16} /> Back to Overview
                        </button>
                    </motion.div>
                </div>
            </main>

            <Footer />
        </div>
    );
}