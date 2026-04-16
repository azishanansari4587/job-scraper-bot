import React from 'react';
import { motion } from 'framer-motion';
import {
    AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts';
import {
    Briefcase, Send, MessageSquare, Bot, AlertCircle, FileText,
    Star, CheckCircle2, Zap, ArrowRight, ExternalLink
} from 'lucide-react';

/**
 * --- PLACEHOLDER DATA ---
 */
const FUNNEL_DATA = [
    { date: 'Mar 01', applications: 12, responses: 2 },
    { date: 'Mar 05', applications: 25, responses: 5 },
    { date: 'Mar 10', applications: 40, responses: 8 },
    { date: 'Mar 15', applications: 45, responses: 12 },
    { date: 'Mar 20', applications: 60, responses: 18 },
    { date: 'Mar 25', applications: 75, responses: 25 },
    { date: 'Mar 30', applications: 85, responses: 31 },
];

const JOB_MATCHES = [
    { id: 1, title: 'Senior Frontend Engineer', company: 'Vercel', salary: '$160k - $200k', match: 92, logo: '▲' },
    { id: 2, title: 'Full Stack Developer', company: 'Stripe', salary: '$140k - $180k', match: 88, logo: 'S' },
    { id: 3, title: 'React Engineer', company: 'Discord', salary: '$130k - $170k', match: 78, logo: 'D' },
    { id: 4, title: 'UI/UX Developer', company: 'Figma', salary: '$120k - $150k', match: 72, logo: 'F' },
];

const BOT_ACTIVITY = [
    { id: 1, time: '10:45 AM', text: 'Auto-applied to Senior Frontend Engineer at Vercel.', type: 'apply' },
    { id: 2, time: '09:30 AM', text: 'Tailored resume variant for Stripe based on JD.', type: 'resume' },
    { id: 3, time: '08:15 AM', text: 'Scraped 45 new jobs from LinkedIn matching "React".', type: 'scrape' },
    { id: 4, time: 'Yesterday', text: 'Detected 2 interview requests. Awaiting your review.', type: 'alert' },
];

/**
 * --- ANIMATION VARIANTS ---
 */
const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

/**
 * --- COMPONENTS ---
 */
const MetricCard = ({ title, value, icon: Icon, color, delay }) => (
    <motion.div
        variants={itemVariants}
        className="relative overflow-hidden p-6 rounded-2xl bg-[#0a0a16]/60 backdrop-blur-xl border border-white/5 flex flex-col justify-between group"
    >
        <div className="absolute -inset-4 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out" />
        <div className="flex items-start justify-between mb-4 relative z-10">
            <div className={`p-3 rounded-xl bg-${color}-500/10 text-${color}-400`}>
                <Icon size={24} />
            </div>
            {title === "Active Bots" && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20">
                    <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.8)] animate-pulse" />
                    <span className="text-xs font-semibold text-green-400 font-mono">RUNNING</span>
                </div>
            )}
        </div>
        <div className="relative z-10">
            <h3 className="text-slate-400 text-sm font-medium mb-1">{title}</h3>
            <p className="text-3xl font-bold tracking-tight text-white">{value}</p>
        </div>
    </motion.div>
);

const CircularProgress = ({ value }) => {
    const radius = 60;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (value / 100) * circumference;

    return (
        <div className="relative flex items-center justify-center w-full">
            <svg className="w-40 h-40 transform -rotate-90">
                <circle
                    cx="80" cy="80" r={radius}
                    stroke="rgba(255,255,255,0.05)"
                    strokeWidth="12" fill="none"
                />
                <motion.circle
                    cx="80" cy="80" r={radius}
                    stroke="url(#purpleGradient)"
                    strokeWidth="12" fill="none" strokeLinecap="round"
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset }}
                    transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
                    strokeDasharray={circumference}
                />
                <defs>
                    <linearGradient id="purpleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#a855f7" />
                        <stop offset="100%" stopColor="#d946ef" />
                    </linearGradient>
                </defs>
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
                <span className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-fuchsia-400">
                    {value}%
                </span>
                <span className="text-xs text-slate-400 uppercase tracking-widest font-semibold mt-1">Global ATS</span>
            </div>
        </div>
    );
};

export default function JobAnalyticsDashboard() {
    return (
        <div className="min-h-screen bg-[#050505] text-slate-200 p-4 md:p-8 font-sans selection:bg-purple-500/30">

            {/* Header */}
            <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-2 flex items-center gap-3">
                        <Zap className="text-purple-500 drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]" size={32} />
                        ScrapeMind AI
                    </h1>
                    <p className="text-slate-400 max-w-xl">Advanced Job Analytics & Autonomous Tracking System. Monitor your custom bots, resume health, and pipeline analytics.</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium transition-all flex items-center gap-2">
                        <bot /> Configure Bots
                    </button>
                    <button className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] text-white text-sm font-semibold transition-all flex items-center gap-2">
                        <Zap size={16} /> Fast Apply Mode
                    </button>
                </div>
            </header>

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6"
            >
                {/* 1. Top Level Stats */}
                <MetricCard title="Jobs Scraped" value="12,450" icon={Briefcase} color="blue" />
                <MetricCard title="Auto-Apps Sent" value="842" icon={Send} color="purple" />
                <MetricCard title="Interviews/Responses" value="31" icon={MessageSquare} color="green" />
                <MetricCard title="Active Bots" value="4 Engine" icon={Bot} color="emerald" />

                {/* 2. Resume Health & ATS Score */}
                <motion.div variants={itemVariants} className="col-span-1 lg:col-span-2 row-span-2 p-8 rounded-3xl bg-[#0a0a16]/60 backdrop-blur-xl border border-white/5 flex flex-col justify-center items-center relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50" />

                    <div className="w-full flex justify-between items-center mb-6">
                        <h2 className="text-lg font-bold text-white flex items-center gap-2">
                            <FileText size={20} className="text-purple-400" /> Resume Health
                        </h2>
                        <span className="text-xs px-3 py-1 rounded-full bg-purple-500/10 text-purple-300 font-medium border border-purple-500/20">
                            Evaluated against 10k+ JDs
                        </span>
                    </div>

                    <CircularProgress value={82} />

                    <div className="w-full mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-col gap-2 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-16 h-16 bg-red-500/10 rounded-full blur-xl -translate-y-1/2 translate-x-1/2" />
                            <AlertCircle size={18} className="text-red-400" />
                            <div>
                                <h4 className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Missing Keywords</h4>
                                <p className="text-sm font-medium text-white mt-1">Redux, GraphQL, Cypress</p>
                            </div>
                        </div>
                        <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-col gap-2 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-16 h-16 bg-yellow-500/10 rounded-full blur-xl -translate-y-1/2 translate-x-1/2" />
                            <AlertCircle size={18} className="text-yellow-400" />
                            <div>
                                <h4 className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Formatting</h4>
                                <p className="text-sm font-medium text-white mt-1">Minor spacing inconsistencies</p>
                            </div>
                        </div>
                        <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-col gap-2 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-16 h-16 bg-green-500/10 rounded-full blur-xl -translate-y-1/2 translate-x-1/2" />
                            <CheckCircle2 size={18} className="text-green-400" />
                            <div>
                                <h4 className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Strong Impact</h4>
                                <p className="text-sm font-medium text-white mt-1">Excellent action verbs used</p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* 3. Smart Job Matches */}
                <motion.div variants={itemVariants} className="col-span-1 lg:col-span-2 row-span-2 p-6 rounded-3xl bg-[#0a0a16]/60 backdrop-blur-xl border border-white/5 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-lg font-bold text-white flex items-center gap-2">
                            <Star size={20} className="text-yellow-400 fill-yellow-400/20" /> Highly Recommended by AI
                        </h2>
                        <button className="text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors flex items-center gap-1">
                            View All <ArrowRight size={14} />
                        </button>
                    </div>

                    <div className="flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar">
                        {JOB_MATCHES.map((job) => (
                            <motion.div
                                key={job.id}
                                whileHover={{ y: -4, scale: 1.01 }}
                                className="p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/5 hover:border-blue-500/30 transition-all flex items-center justify-between group cursor-pointer"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 flex items-center justify-center text-lg font-bold text-white shadow-inner">
                                        {job.logo}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-white group-hover:text-blue-400 transition-colors">{job.title}</h3>
                                        <div className="text-sm font-medium text-slate-400 flex items-center gap-3 mt-1">
                                            <span>{job.company}</span>
                                            <span className="w-1 h-1 rounded-full bg-slate-600" />
                                            <span className="text-slate-300">{job.salary}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="px-3 py-1.5 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400 text-sm font-bold flex items-center gap-1.5 shadow-[0_0_15px_rgba(249,115,22,0.15)]">
                                        {job.match > 90 ? '🔥' : '✨'} {job.match}% Match
                                    </div>
                                    <button className="h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors opacity-0 group-hover:opacity-100 flex items-center gap-2 whitespace-nowrap">
                                        <Zap size={14} /> 1-Click Apply
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* 4. Application Funnel Chart */}
                <motion.div variants={itemVariants} className="col-span-1 lg:col-span-3 p-6 rounded-3xl bg-[#0a0a16]/60 backdrop-blur-xl border border-white/5">
                    <div className="mb-6">
                        <h2 className="text-lg font-bold text-white flex items-center gap-2">
                            <TrendingUpIcon size={20} className="text-blue-400" /> Application Funnel (30 Days)
                        </h2>
                        <p className="text-sm text-slate-400 mt-1">Tracking auto-applications vs positive responses received.</p>
                    </div>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={FUNNEL_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorResp" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="date" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#f8fafc' }}
                                    itemStyle={{ fontSize: '14px', fontWeight: 500 }}
                                />
                                <Area type="monotone" dataKey="applications" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorApps)" name="Applications Sent" />
                                <Area type="monotone" dataKey="responses" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorResp)" name="Responses" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* 5. Recent Bot Activity (Timeline) */}
                <motion.div variants={itemVariants} className="col-span-1 p-6 rounded-3xl bg-[#0a0a16]/60 backdrop-blur-xl border border-white/5">
                    <div className="mb-6 flex justify-between items-center">
                        <h2 className="text-lg font-bold text-white flex items-center gap-2">
                            <ActivityIcon size={20} className="text-emerald-400" /> Bot Activity
                        </h2>
                    </div>
                    <div className="relative border-l border-white/10 ml-3 space-y-6">
                        {BOT_ACTIVITY.map((activity, i) => (
                            <div key={activity.id} className="relative pl-6">
                                <span className={`absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full ring-4 ring-[#0a0a16] ${activity.type === 'apply' ? 'bg-blue-500' :
                                        activity.type === 'resume' ? 'bg-purple-500' :
                                            activity.type === 'scrape' ? 'bg-indigo-500' : 'bg-yellow-500'
                                    }`} />
                                <div className="text-xs font-semibold text-slate-500 mb-1">{activity.time}</div>
                                <div className="text-sm text-slate-300 leading-snug font-medium">{activity.text}</div>
                            </div>
                        ))}
                    </div>
                    <button className="w-full mt-6 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-slate-300 text-sm font-semibold transition-colors">
                        View Full Logs
                    </button>
                </motion.div>

            </motion.div>
        </div>
    );
}

const TrendingUpIcon = ({ ...props }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
);

const ActivityIcon = ({ ...props }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
);
