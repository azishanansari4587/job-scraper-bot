import React from 'react';
import { motion } from 'framer-motion';
import { Bot, FileText, Search, BarChart3, Globe, ShieldCheck, Zap } from 'lucide-react';

const features = [
    {
        title: "Multi-Platform Scraping",
        description: "Simultaneously source high-quality jobs from LinkedIn, Indeed, Glassdoor, and Wellfound. Our engine bypasses bot detection with human-like behavior.",
        icon: <Search className="w-6 h-6" />,
        colSpan: "md:col-span-2",
        color: "blue",
        badge: "Hot",
        visual: (
            <div className="mt-6 flex flex-wrap gap-2">
                {['LinkedIn', 'Indeed', 'Otta', 'Wellfound'].map(p => (
                    <span key={p} className="px-3 py-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 text-xs font-bold text-blue-400 whitespace-nowrap">{p}</span>
                ))}
            </div>
        )
    },
    {
        title: "Smart AI Filters",
        description: "Set your tech stack and salary. Our LLM-powered agent understands context, not just keywords.",
        icon: <Bot className="w-6 h-6" />,
        colSpan: "md:col-span-1",
        color: "purple",
        visual: (
            <div className="mt-6 p-4 rounded-xl bg-purple-500/5 border border-purple-500/10 text-xs font-mono text-purple-400/70 leading-relaxed">
                match_score: 0.98 <br />
                status: "Ideal Candidate"
            </div>
        )
    },
    {
        title: "Tailored Resumes",
        description: "Perfectly tailored PDF resumes for every job description, maximizing your ATS score automatically.",
        icon: <FileText className="w-6 h-6" />,
        colSpan: "md:col-span-1",
        color: "emerald",
        visual: (
            <div className="mt-6 flex items-center gap-3">
                <div className="h-2 flex-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: '85%' }}
                        transition={{ duration: 1.2, ease: "easeOut" }}
                        className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full"
                    />
                </div>
                <span className="text-xs font-bold text-emerald-400 whitespace-nowrap">85% Score</span>
            </div>
        )
    },
    {
        title: "Analytics Dashboard",
        description: "Monitor response rates and view automated logs of your AI agent. Data-driven job hunting at its best.",
        icon: <BarChart3 className="w-6 h-6" />,
        colSpan: "md:col-span-2",
        color: "orange",
        visual: (
            <div className="mt-6 flex items-end gap-1.5 h-16">
                {[40, 70, 45, 90, 65, 80, 55, 75].map((h, i) => (
                    <motion.div
                        key={i}
                        initial={{ height: 0 }}
                        whileInView={{ height: `${h}%` }}
                        transition={{ delay: i * 0.08, duration: 0.5 }}
                        className="flex-1 bg-orange-500/20 border-t-2 border-orange-500 rounded-t-sm"
                    />
                ))}
            </div>
        )
    }
];

const colorStyles = {
    blue: "border-blue-500/20 hover:border-blue-500/40 dark:bg-blue-500/[0.03]",
    purple: "border-purple-500/20 hover:border-purple-500/40 dark:bg-purple-500/[0.03]",
    emerald: "border-emerald-500/20 hover:border-emerald-500/40 dark:bg-emerald-500/[0.03]",
    orange: "border-orange-500/20 hover:border-orange-500/40 dark:bg-orange-500/[0.03]",
};

const iconBg = {
    blue: "bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400",
    purple: "bg-purple-100 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400",
    emerald: "bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    orange: "bg-orange-100 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400",
};

export default function FeatureGrid() {
    return (
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Section Header */}
            <div className="mb-16 md:mb-20 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-black uppercase tracking-widest mb-6"
                >
                    <Zap size={14} fill="currentColor" /> Features
                </motion.div>
                <motion.h2
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white mb-6 tracking-tighter leading-tight"
                >
                    Built for the <br className="hidden sm:block" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600">Modern Engineer.</span>
                </motion.h2>
                <p className="max-w-2xl mx-auto text-base md:text-lg text-slate-600 dark:text-gray-400 font-medium leading-relaxed">
                    Powerful automation that behaves like a human, but works with the speed of a machine.
                </p>
            </div>

            {/* Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
                {features.map((f, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 25 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1, duration: 0.5 }}
                        viewport={{ once: true, margin: "-50px" }}
                        className={`${f.colSpan} group relative p-6 sm:p-8 rounded-2xl md:rounded-3xl border bg-white dark:bg-[#080811] ${colorStyles[f.color]} transition-all duration-500 hover:-translate-y-1 overflow-hidden shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] dark:shadow-none`}
                    >
                        {/* Glass Shine Effect on Hover */}
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.06),transparent_60%)]" />

                        <div className="relative z-10">
                            <div className="flex justify-between items-start mb-5">
                                <div className={`p-3 rounded-xl ${iconBg[f.color]} group-hover:scale-110 transition-transform duration-500`}>
                                    {f.icon}
                                </div>
                                {f.badge && (
                                    <span className="px-3 py-1 rounded-full bg-blue-500 text-white text-[10px] font-black uppercase tracking-widest">
                                        {f.badge}
                                    </span>
                                )}
                            </div>

                            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-3 tracking-tight">{f.title}</h3>
                            <p className="text-slate-600 dark:text-gray-400 text-sm leading-relaxed">{f.description}</p>

                            {/* Inner Card Visuals */}
                            {f.visual}
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Bottom Trust Icons */}
            <div className="mt-16 md:mt-20 pt-10 border-t border-slate-200 dark:border-white/5 flex flex-wrap justify-center items-center gap-8 md:gap-16 text-slate-400 dark:text-gray-500">
                <div className="flex items-center gap-3">
                    <Globe size={22} /> <span className="font-bold text-base">Global Reach</span>
                </div>
                <div className="flex items-center gap-3">
                    <ShieldCheck size={22} /> <span className="font-bold text-base">Secure Auth</span>
                </div>
                <div className="flex items-center gap-3">
                    <Zap size={22} /> <span className="font-bold text-base">Real-time Logs</span>
                </div>
            </div>
        </div>
    );
}