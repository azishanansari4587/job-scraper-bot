import React from 'react';
import { motion } from 'framer-motion';
import { Terminal, Zap, ArrowRight, Play, CheckCircle, Search, Cpu } from 'lucide-react';

const terminalLogs = [
    { text: "Initializing ScrapeMind Agent v2.0...", color: "text-blue-400" },
    { text: "Connecting to LinkedIn, Indeed, Glassdoor...", color: "text-gray-400" },
    { text: "Searching: 'Full Stack Developer' | 'Remote'", color: "text-indigo-400" },
    { text: "Found 127 matching roles. Filtering with AI...", color: "text-gray-400" },
    { text: "✅ Match Found: Senior React Dev at Google (98%)", color: "text-green-400" },
    { text: "Tailoring Resume 'Mohammad_Zishan_CV.pdf'...", color: "text-yellow-400" },
    { text: "🚀 Application submitted to TechCorp!", color: "text-purple-400 font-bold" },
    { text: "Status: Waiting for next batch...", color: "text-gray-500" },
];

export default function HeroSection() {
    return (
        <section className="relative flex flex-col items-center justify-start min-h-[90vh] px-4 pt-28 sm:pt-32 md:pt-40 lg:pt-48 pb-16 md:pb-20 overflow-hidden bg-transparent">

            {/* Background Effects */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1400px] h-[600px] bg-blue-600/10 dark:bg-blue-500/5 blur-[140px] rounded-full pointer-events-none" />

            <div className="w-full px-4 sm:px-6 mx-auto max-w-7xl relative z-10 flex flex-col items-center">

                {/* Modern Badge */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 mb-6 md:mb-8 backdrop-blur-md shadow-xl"
                >
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                    </span>
                    <span className="text-xs md:text-sm font-bold tracking-wide text-slate-600 dark:text-gray-300 uppercase">
                        New: Multi-Agent Orchestration is Live
                    </span>
                </motion.div>

                {/* Main Headline */}
                <motion.h1
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-black tracking-tighter text-slate-900 dark:text-white mb-6 md:mb-8 leading-[0.95] text-center"
                >
                    Apply to 100+ Jobs <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600">
                        While You Sleep.
                    </span>
                </motion.h1>

                {/* Subtitle */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="max-w-2xl text-center text-base sm:text-lg md:text-xl text-slate-600 dark:text-gray-400 mb-10 md:mb-14 leading-relaxed px-2"
                >
                    The first AI-powered job search engine that scrapes, filters, and auto-applies with human-like precision. Get the interviews you deserve, without the manual grind.
                </motion.p>

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-20 md:mb-28 w-full sm:w-auto justify-center items-center">
                    <button className="w-full sm:w-auto px-8 sm:px-10 py-4 sm:py-5 rounded-2xl bg-blue-600 text-white font-black text-base sm:text-lg hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-blue-500/25 flex items-center justify-center gap-3 group">
                        Start Your Bot <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                    </button>
                    <button className="w-full sm:w-auto px-8 sm:px-10 py-4 sm:py-5 rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-900 dark:text-white font-bold text-base sm:text-lg hover:bg-slate-200 dark:hover:bg-white/10 transition-all flex items-center justify-center gap-3 border border-slate-200 dark:border-white/10">
                        <Play className="fill-current w-4 h-4" /> Watch Demo
                    </button>
                </div>

                {/* Terminal Mockup */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="w-full max-w-3xl lg:max-w-4xl relative group"
                >
                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl md:rounded-3xl blur opacity-20 group-hover:opacity-30 transition duration-1000"></div>

                    <div className="relative rounded-xl md:rounded-2xl bg-slate-900 border border-white/10 shadow-2xl overflow-hidden">
                        {/* Terminal Header */}
                        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-white/5 bg-white/5">
                            <div className="flex gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                                <div className="w-3 h-3 rounded-full bg-green-500/80" />
                            </div>
                            <div className="text-[10px] font-black tracking-widest text-white/30 uppercase flex items-center gap-2">
                                <Cpu size={12} /> Agent_01_Main_Thread
                            </div>
                        </div>

                        {/* Terminal Body */}
                        <div className="p-4 sm:p-6 md:p-8 font-mono text-xs sm:text-sm md:text-base h-[250px] sm:h-[300px] md:h-[350px] overflow-y-auto custom-scrollbar">
                            <div className="space-y-2 sm:space-y-3">
                                {terminalLogs.map((log, index) => (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{
                                            delay: 0.8 + (index * 0.4),
                                            repeat: Infinity,
                                            repeatDelay: 5,
                                            repeatType: "reverse"
                                        }}
                                        className={`flex items-start gap-2 sm:gap-3 ${log.color}`}
                                    >
                                        <span className="opacity-50 text-white shrink-0">➜</span>
                                        <span className="break-words">{log.text}</span>
                                    </motion.div>
                                ))}
                            </div>

                            <div className="absolute bottom-0 left-0 right-0 h-16 sm:h-24 bg-gradient-to-t from-slate-900 to-transparent pointer-events-none" />
                        </div>
                    </div>

                    {/* Floating Badge */}
                    <motion.div
                        animate={{ y: [0, -15, 0] }}
                        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                        className="hidden lg:flex absolute -right-10 xl:-right-16 top-16 xl:top-20 p-4 rounded-2xl bg-white dark:bg-slate-800 shadow-2xl border border-slate-200 dark:border-white/10 items-center gap-3"
                    >
                        <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center text-blue-600">
                            <CheckCircle size={20} />
                        </div>
                        <div>
                            <p className="text-[10px] uppercase font-black text-slate-400">Match Accuracy</p>
                            <p className="text-lg font-black text-slate-900 dark:text-white">98.4%</p>
                        </div>
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
}