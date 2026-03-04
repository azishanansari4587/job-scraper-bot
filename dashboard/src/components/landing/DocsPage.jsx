import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    Bot, Zap, ArrowLeft, Search, FileText, BarChart3, Shield, Globe,
    Terminal, Settings, Rocket, ChevronRight, ChevronLeft, CheckCircle, Code,
    Database, Key, Bell, Play, BookOpen, Cpu, ArrowRight, Copy, Check,
    Sun, Moon, Menu, X
} from 'lucide-react';

/* ─────────────── Docs Sidebar Sections ─────────────── */
const sections = [
    {
        title: "Getting Started",
        icon: <Rocket size={16} />,
        items: [
            { id: "introduction", label: "Introduction" },
            { id: "quick-start", label: "Quick Start Guide" },
            { id: "installation", label: "Installation & Setup" },
        ]
    },
    {
        title: "Core Concepts",
        icon: <Cpu size={16} />,
        items: [
            { id: "how-it-works", label: "How It Works" },
            { id: "ai-engine", label: "AI Matching Engine" },
            { id: "platforms", label: "Supported Platforms" },
        ]
    },
    {
        title: "Features",
        icon: <Zap size={16} />,
        items: [
            { id: "job-scraping", label: "Job Scraping" },
            { id: "resume-tailoring", label: "Resume Tailoring" },
            { id: "auto-apply", label: "Auto-Apply" },
            { id: "analytics", label: "Analytics Dashboard" },
        ]
    },
    {
        title: "Configuration",
        icon: <Settings size={16} />,
        items: [
            { id: "api-keys", label: "API Keys & Auth" },
            { id: "filters", label: "Job Filters & Preferences" },
            { id: "notifications", label: "Notifications" },
        ]
    },
    {
        title: "API Reference",
        icon: <Code size={16} />,
        items: [
            { id: "api-overview", label: "API Overview" },
            { id: "endpoints", label: "Endpoints" },
            { id: "webhooks", label: "Webhooks" },
        ]
    },
];

/* Flat list of all section items for prev/next navigation */
const allItems = sections.flatMap(s => s.items.map(item => ({ ...item, category: s.title })));

/* ─────────────── Code Block Component ─────────────── */
function CodeBlock({ code, language = "bash", title }) {
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };
    return (
        <div className="rounded-xl border border-slate-200 dark:border-white/10 overflow-hidden my-6 bg-slate-900">
            {title && (
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-white/5">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{title}</span>
                    <button onClick={handleCopy} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors">
                        {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                        {copied ? "Copied!" : "Copy"}
                    </button>
                </div>
            )}
            <pre className="p-4 sm:p-5 overflow-x-auto text-sm leading-relaxed">
                <code className="text-emerald-400 font-mono">{code}</code>
            </pre>
        </div>
    );
}

/* ─────────────── Step Card Component ─────────────── */
function StepCard({ number, title, description, children }) {
    return (
        <div className="relative pl-10 sm:pl-14 pb-10 last:pb-0">
            {/* Vertical connector line */}
            <div className="absolute left-[18px] sm:left-[26px] top-10 bottom-0 w-px bg-slate-200 dark:bg-white/10 last:hidden" />
            {/* Step number circle */}
            <div className="absolute left-0 sm:left-1 top-0 w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center text-sm sm:text-base font-black shadow-lg shadow-blue-500/20">
                {number}
            </div>
            <div>
                <h4 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2">{title}</h4>
                <p className="text-slate-600 dark:text-gray-400 text-sm leading-relaxed mb-4">{description}</p>
                {children}
            </div>
        </div>
    );
}

/* ─────────────── Feature Card Component ─────────────── */
function FeatureCard({ icon, title, description }) {
    return (
        <div className="p-5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] hover:border-blue-500/30 transition-colors">
            <div className="p-2.5 rounded-lg bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 w-fit mb-3">
                {icon}
            </div>
            <h4 className="font-bold text-slate-900 dark:text-white mb-1.5">{title}</h4>
            <p className="text-sm text-slate-500 dark:text-gray-400 leading-relaxed">{description}</p>
        </div>
    );
}

/* ─────────────── Prev / Next Section Navigation ─────────────── */
function SectionNav({ currentId, onNavigate }) {
    const currentIndex = allItems.findIndex(item => item.id === currentId);
    const prev = currentIndex > 0 ? allItems[currentIndex - 1] : null;
    const next = currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;

    return (
        <div className="flex items-stretch gap-4 mt-12 pt-8 border-t border-slate-200 dark:border-white/5">
            {/* Previous */}
            {prev ? (
                <button
                    onClick={() => onNavigate(prev.id)}
                    className="flex-1 group text-left p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] hover:border-blue-500/30 dark:hover:border-blue-500/30 transition-all hover:-translate-y-0.5"
                >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 dark:text-gray-500 uppercase tracking-wider mb-2">
                        <ChevronLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                        Previous
                    </div>
                    <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">{prev.label}</p>
                    <p className="text-[11px] text-slate-400 dark:text-gray-500 mt-0.5">{prev.category}</p>
                </button>
            ) : (
                <div className="flex-1" />
            )}

            {/* Next */}
            {next ? (
                <button
                    onClick={() => onNavigate(next.id)}
                    className="flex-1 group text-right p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] hover:border-blue-500/30 dark:hover:border-blue-500/30 transition-all hover:-translate-y-0.5"
                >
                    <div className="flex items-center justify-end gap-1.5 text-xs font-bold text-slate-400 dark:text-gray-500 uppercase tracking-wider mb-2">
                        Next
                        <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                    <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">{next.label}</p>
                    <p className="text-[11px] text-slate-400 dark:text-gray-500 mt-0.5">{next.category}</p>
                </button>
            ) : (
                <div className="flex-1" />
            )}
        </div>
    );
}


/* ─────────────── Section Content Components ─────────────── */

function IntroductionSection() {
    return (
        <>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-black uppercase tracking-widest mb-5">
                <BookOpen size={12} /> Getting Started
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6 tracking-tighter leading-tight">
                Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">ScrapeMind AI</span>
            </h1>
            <p className="text-lg text-slate-600 dark:text-gray-400 leading-relaxed mb-6">
                ScrapeMind AI is your personal AI-powered job hunting agent. It scrapes jobs from 6+ platforms,
                filters them using AI, tailors your resume for each role, and auto-applies — all while you sleep.
            </p>
            <div className="p-5 rounded-xl bg-blue-50 dark:bg-blue-500/5 border border-blue-200 dark:border-blue-500/20 text-sm text-blue-800 dark:text-blue-300 leading-relaxed">
                <strong>💡 What you'll learn:</strong> How to set up your ScrapeMind agent, configure filters,
                connect platforms, and start receiving targeted job matches automatically.
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02]">
                    <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 w-fit mb-3"><Search size={18} /></div>
                    <h4 className="font-bold text-slate-900 dark:text-white mb-1">6+ Platforms</h4>
                    <p className="text-xs text-slate-500 dark:text-gray-400">LinkedIn, Indeed, Glassdoor & more</p>
                </div>
                <div className="p-5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02]">
                    <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 w-fit mb-3"><Bot size={18} /></div>
                    <h4 className="font-bold text-slate-900 dark:text-white mb-1">AI-Powered</h4>
                    <p className="text-xs text-slate-500 dark:text-gray-400">GPT-4o powered matching engine</p>
                </div>
                <div className="p-5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02]">
                    <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 w-fit mb-3"><Rocket size={18} /></div>
                    <h4 className="font-bold text-slate-900 dark:text-white mb-1">Auto-Apply</h4>
                    <p className="text-xs text-slate-500 dark:text-gray-400">Applies while you sleep</p>
                </div>
            </div>
        </>
    );
}

function QuickStartSection() {
    return (
        <>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-3">
                <Play size={24} className="text-blue-500" /> Quick Start Guide
            </h2>
            <p className="text-slate-600 dark:text-gray-400 mb-8 leading-relaxed">
                Get up and running in under 5 minutes. Follow these steps to launch your first AI job search agent.
            </p>

            <StepCard number="1" title="Create Your Account" description="Sign up for free at scrapemind.ai. No credit card required for the Starter plan.">
                <CodeBlock title="Or via CLI" code={`npx scrapemind-cli login\n# Opens browser for OAuth authentication`} />
            </StepCard>

            <StepCard number="2" title="Configure Your Profile" description="Set your job preferences — role, tech stack, experience level, salary range, and preferred locations.">
                <CodeBlock title="Example Config (config.yaml)" code={`profile:\n  role: "Full Stack Developer"\n  experience: "3-5 years"\n  tech_stack:\n    - React\n    - Node.js\n    - Python\n  salary_min: 80000\n  locations:\n    - Remote\n    - New York\n    - San Francisco`} />
            </StepCard>

            <StepCard number="3" title="Connect Platforms" description="Link your job platform accounts. ScrapeMind uses browser-like sessions to avoid bot detection.">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {['LinkedIn', 'Indeed', 'Glassdoor', 'Wellfound', 'Otta', 'ZipRecruiter'].map(p => (
                        <div key={p} className="px-4 py-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] text-sm font-bold text-center hover:border-blue-500/30 transition-colors cursor-pointer">
                            {p}
                        </div>
                    ))}
                </div>
            </StepCard>

            <StepCard number="4" title="Upload Your Resume" description="Upload your master resume (PDF or DOCX). The AI will tailor it for each individual job application.">
                <CodeBlock title="Upload Command" code={`scrapemind upload resume ./my_resume.pdf\n\n# Output:\n# ✅ Resume uploaded successfully\n# 📊 ATS Score: 72/100\n# 💡 Tip: Add more quantified achievements to boost your score`} />
            </StepCard>

            <StepCard number="5" title="Launch Your Agent" description="Start your ScrapeMind agent. It will continuously search, filter, tailor, and apply on your behalf.">
                <CodeBlock title="Launch Agent" code={`scrapemind agent start\n\n# ⚡ ScrapeMind Agent v2.0 initialized\n# 🔗 Connected to: LinkedIn, Indeed, Glassdoor\n# 🔍 Searching: "Full Stack Developer" | Remote\n# 🤖 AI Engine: GPT-4o | Match Threshold: 85%\n# ✅ Agent is LIVE — monitoring 6 platforms`} />
            </StepCard>
        </>
    );
}

function InstallationSection() {
    return (
        <>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-3">
                <Terminal size={24} className="text-purple-500" /> Installation & Setup
            </h2>
            <p className="text-slate-600 dark:text-gray-400 mb-6 leading-relaxed">
                ScrapeMind can be used via the web dashboard (recommended) or via the CLI for advanced users.
            </p>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Web Dashboard (Recommended)</h3>
            <p className="text-slate-600 dark:text-gray-400 mb-4 text-sm leading-relaxed">
                Simply visit <strong>scrapemind.ai</strong> and sign up. The web dashboard provides a visual interface
                for all configuration, monitoring, and analytics.
            </p>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3 mt-8">CLI Installation</h3>
            <CodeBlock title="Install via npm" code={`npm install -g @scrapemind/cli\n\n# Verify installation\nscrapemind --version\n# v2.0.4`} />

            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3 mt-8">System Requirements</h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-gray-400">
                <li className="flex items-start gap-2"><CheckCircle size={16} className="text-emerald-500 shrink-0 mt-0.5" /> Node.js 18+ (for CLI)</li>
                <li className="flex items-start gap-2"><CheckCircle size={16} className="text-emerald-500 shrink-0 mt-0.5" /> Chrome or Firefox browser (for session-based scraping)</li>
                <li className="flex items-start gap-2"><CheckCircle size={16} className="text-emerald-500 shrink-0 mt-0.5" /> Active internet connection</li>
                <li className="flex items-start gap-2"><CheckCircle size={16} className="text-emerald-500 shrink-0 mt-0.5" /> PDF/DOCX resume file ready</li>
            </ul>
        </>
    );
}

function HowItWorksSection() {
    return (
        <>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-3">
                <Cpu size={24} className="text-indigo-500" /> How It Works
            </h2>
            <p className="text-slate-600 dark:text-gray-400 mb-8 leading-relaxed">
                ScrapeMind AI operates as a multi-agent pipeline. Each stage is handled by a specialized AI agent.
            </p>

            <div className="space-y-4">
                {[
                    { step: "Scraper Agent", desc: "Crawls job boards using headless browser sessions with human-like behavior patterns to avoid detection. Extracts job titles, descriptions, requirements, and salary data.", icon: <Search size={18} /> },
                    { step: "Filter Agent", desc: "Uses your configured preferences and LLM-powered semantic understanding to score each job. Filters out irrelevant roles and ranks matches by fit score (0-100%).", icon: <Zap size={18} /> },
                    { step: "Resume Agent", desc: "Takes your master resume and tailors it for each specific job description. Adjusts keywords, quantifies achievements, and optimizes for ATS compatibility.", icon: <FileText size={18} /> },
                    { step: "Apply Agent", desc: "Fills out application forms automatically using your profile data. Handles multi-step applications, cover letters, and platform-specific quirks.", icon: <Rocket size={18} /> },
                    { step: "Analytics Agent", desc: "Tracks response rates, application statuses, and provides weekly reports. Learns from your success patterns to improve future applications.", icon: <BarChart3 size={18} /> },
                ].map((item, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex gap-4 p-5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] hover:border-blue-500/20 transition-colors"
                    >
                        <div className="p-2.5 rounded-lg bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 h-fit shrink-0">
                            {item.icon}
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-900 dark:text-white mb-1">{item.step}</h4>
                            <p className="text-sm text-slate-500 dark:text-gray-400 leading-relaxed">{item.desc}</p>
                        </div>
                    </motion.div>
                ))}
            </div>
        </>
    );
}

function AIEngineSection() {
    return (
        <>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-3">
                <Bot size={24} className="text-emerald-500" /> AI Matching Engine
            </h2>
            <p className="text-slate-600 dark:text-gray-400 mb-6 leading-relaxed">
                Our AI engine goes beyond keyword matching. It understands job context, company culture signals,
                tech stack compatibility, and career trajectory alignment.
            </p>
            <CodeBlock title="Match Score Output Example" code={`{\n  "job_title": "Senior React Developer",\n  "company": "Google",\n  "match_score": 0.94,\n  "breakdown": {\n    "tech_stack_match": 0.97,\n    "experience_fit": 0.92,\n    "salary_alignment": 0.88,\n    "culture_signals": 0.96,\n    "location_match": 1.0\n  },\n  "recommendation": "STRONG_MATCH",\n  "auto_apply": true\n}`} />
        </>
    );
}

function PlatformsSection() {
    return (
        <>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-3">
                <Globe size={24} className="text-orange-500" /> Supported Platforms
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                    { name: "LinkedIn", status: "Full Support", desc: "Jobs, Easy Apply, company research" },
                    { name: "Indeed", status: "Full Support", desc: "Job search, one-click apply" },
                    { name: "Glassdoor", status: "Full Support", desc: "Jobs + salary data + reviews" },
                    { name: "Wellfound", status: "Full Support", desc: "Startup-focused roles" },
                    { name: "Otta", status: "Full Support", desc: "Tech & startup roles" },
                    { name: "ZipRecruiter", status: "Beta", desc: "Broad job aggregation" },
                ].map((p) => (
                    <div key={p.name} className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02]">
                        <div className="flex items-center justify-between mb-2">
                            <h4 className="font-bold text-slate-900 dark:text-white">{p.name}</h4>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${p.status === 'Full Support'
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                : 'bg-orange-500/10 text-orange-600 dark:text-orange-400'
                                }`}>{p.status}</span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-gray-400">{p.desc}</p>
                    </div>
                ))}
            </div>
        </>
    );
}

function JobScrapingSection() {
    return (
        <>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-3">
                <Search size={24} className="text-blue-500" /> Job Scraping
            </h2>
            <p className="text-slate-600 dark:text-gray-400 mb-6 leading-relaxed">
                ScrapeMind uses headless browser automation with human-like behavior patterns. This includes
                randomized scroll speeds, natural click patterns, and session rotation to avoid detection.
            </p>
            <CodeBlock title="Scraping Configuration" code={`scraping:\n  platforms:\n    - linkedin\n    - indeed\n    - glassdoor\n  behavior:\n    scroll_speed: "human"     # natural scrolling\n    click_delay: "random"     # 200-800ms random delay\n    session_rotation: true    # rotate browser sessions\n  schedule:\n    frequency: "every_6_hours"\n    max_pages_per_run: 50\n  filters:\n    posted_within: "24h"\n    remote_only: true`} />
        </>
    );
}

function ResumeTailoringSection() {
    return (
        <>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-3">
                <FileText size={24} className="text-emerald-500" /> Resume Tailoring
            </h2>
            <p className="text-slate-600 dark:text-gray-400 mb-6 leading-relaxed">
                For every job match, ScrapeMind AI creates a tailored version of your resume. It analyzes the
                job description and adjusts your resume to maximize ATS (Applicant Tracking System) score.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <FeatureCard icon={<FileText size={18} />} title="Keyword Optimization" description="Matches resume keywords to job description requirements automatically." />
                <FeatureCard icon={<BarChart3 size={18} />} title="ATS Score Preview" description="Shows predicted ATS score before applying so you can review." />
                <FeatureCard icon={<Zap size={18} />} title="Skills Reordering" description="Prioritizes the most relevant skills based on the job posting." />
                <FeatureCard icon={<CheckCircle size={18} />} title="Achievement Quantification" description="AI suggests numerical improvements to your bullet points." />
            </div>
        </>
    );
}

function AutoApplySection() {
    return (
        <>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-3">
                <Rocket size={24} className="text-purple-500" /> Auto-Apply
            </h2>
            <p className="text-slate-600 dark:text-gray-400 mb-6 leading-relaxed">
                Once a job passes your filters and your tailored resume is ready, ScrapeMind can automatically
                submit the application. You can set it to auto-apply or require manual approval.
            </p>
            <CodeBlock title="Auto-Apply Modes" code={`auto_apply:\n  mode: "smart"    # Options: "manual", "auto", "smart"\n  # smart = auto-apply for 90%+ matches, ask for 70-89%\n  \n  approval_threshold: 0.90   # Auto-apply above this score\n  review_threshold: 0.70     # Ask for review between 70-89%\n  reject_below: 0.70         # Skip below 70%\n  \n  daily_limit: 25            # Max applications per day\n  cover_letter: true         # Generate AI cover letter\n  follow_up: true            # Auto follow-up after 5 days`} />
        </>
    );
}

function AnalyticsSection() {
    return (
        <>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-3">
                <BarChart3 size={24} className="text-orange-500" /> Analytics Dashboard
            </h2>
            <p className="text-slate-600 dark:text-gray-400 mb-6 leading-relaxed">
                Track your entire job search from a single dashboard. View application statuses, response rates,
                and AI-powered insights.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                {[
                    { label: "Applied", value: "247", color: "text-blue-500" },
                    { label: "Responses", value: "38", color: "text-emerald-500" },
                    { label: "Interviews", value: "12", color: "text-purple-500" },
                    { label: "Offers", value: "3", color: "text-orange-500" },
                ].map(stat => (
                    <div key={stat.label} className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] text-center">
                        <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
                        <p className="text-xs text-slate-400 font-bold uppercase mt-1">{stat.label}</p>
                    </div>
                ))}
            </div>
        </>
    );
}

function APIKeysSection() {
    return (
        <>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-3">
                <Key size={24} className="text-red-500" /> API Keys & Auth
            </h2>
            <p className="text-slate-600 dark:text-gray-400 mb-6 leading-relaxed">
                Generate API keys from your dashboard to interact with ScrapeMind programmatically.
            </p>
            <CodeBlock title="Authentication" code={`# Set your API key as environment variable\nexport SCRAPEMIND_API_KEY="sk_live_xxxxxxxxxxxx"\n\n# Or pass it directly\nscrapemind agent start --api-key sk_live_xxxxxxxxxxxx\n\n# Test authentication\nscrapemind auth verify\n# ✅ Authenticated as: zishan@example.com (Pro Plan)`} />
        </>
    );
}

function FiltersSection() {
    return (
        <>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-3">
                <Settings size={24} className="text-slate-500" /> Job Filters & Preferences
            </h2>
            <p className="text-slate-600 dark:text-gray-400 mb-6 leading-relaxed">
                Fine-tune what jobs ScrapeMind targets. You can set filters based on role, location, salary, company
                size, tech stack, and more.
            </p>
            <CodeBlock title="Advanced Filters" code={`filters:\n  roles:\n    include:\n      - "Full Stack Developer"\n      - "Frontend Engineer"\n      - "React Developer"\n    exclude:\n      - "Intern"\n      - "Junior"\n  companies:\n    exclude:\n      - "SpamCorp Inc"\n    prefer:\n      - size: ">100 employees"\n      - funding: "Series B+"\n  salary:\n    min: 80000\n    currency: "USD"\n  experience:\n    min_years: 3\n    max_years: 7\n  work_type:\n    - remote\n    - hybrid`} />
        </>
    );
}

function NotificationsSection() {
    return (
        <>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-3">
                <Bell size={24} className="text-yellow-500" /> Notifications
            </h2>
            <p className="text-slate-600 dark:text-gray-400 mb-6 leading-relaxed">
                Stay informed about your agent's activity via email, Slack, Discord, or in-app notifications.
            </p>
            <CodeBlock title="Notification Config" code={`notifications:\n  channels:\n    email:\n      enabled: true\n      frequency: "daily_digest"   # real_time | daily_digest | weekly\n    slack:\n      enabled: true\n      webhook: "https://hooks.slack.com/services/xxx"\n      events:\n        - application_submitted\n        - interview_scheduled\n        - high_match_found\n    discord:\n      enabled: false\n  quiet_hours:\n    start: "22:00"\n    end: "08:00"\n    timezone: "Asia/Kolkata"`} />
        </>
    );
}

function APIOverviewSection() {
    return (
        <>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-3">
                <Code size={24} className="text-cyan-500" /> API Overview
            </h2>
            <p className="text-slate-600 dark:text-gray-400 mb-6 leading-relaxed">
                The ScrapeMind REST API allows you to programmatically manage your agents, fetch job matches,
                trigger applications, and access analytics data.
            </p>
            <CodeBlock title="Base URL" code={`https://api.scrapemind.ai/v1`} />
            <CodeBlock title="Example: List Jobs" code={`curl -X GET https://api.scrapemind.ai/v1/jobs \\\n  -H "Authorization: Bearer sk_live_xxxxx" \\\n  -H "Content-Type: application/json"\n\n# Response\n{\n  "data": [\n    {\n      "id": "job_abc123",\n      "title": "Senior React Developer",\n      "company": "Google",\n      "match_score": 0.94,\n      "status": "applied",\n      "applied_at": "2026-03-04T10:30:00Z"\n    }\n  ],\n  "total": 247,\n  "page": 1\n}`} />
        </>
    );
}

function EndpointsSection() {
    return (
        <>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-3">
                <Database size={24} className="text-indigo-500" /> Endpoints
            </h2>
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-slate-200 dark:border-white/10">
                            <th className="text-left py-3 px-4 text-xs font-black text-slate-400 uppercase tracking-wider">Method</th>
                            <th className="text-left py-3 px-4 text-xs font-black text-slate-400 uppercase tracking-wider">Endpoint</th>
                            <th className="text-left py-3 px-4 text-xs font-black text-slate-400 uppercase tracking-wider">Description</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                        {[
                            { method: "GET", endpoint: "/v1/jobs", desc: "List all matched jobs" },
                            { method: "GET", endpoint: "/v1/jobs/:id", desc: "Get job details" },
                            { method: "POST", endpoint: "/v1/jobs/:id/apply", desc: "Trigger application" },
                            { method: "GET", endpoint: "/v1/agent/status", desc: "Get agent status" },
                            { method: "POST", endpoint: "/v1/agent/start", desc: "Start the agent" },
                            { method: "POST", endpoint: "/v1/agent/stop", desc: "Stop the agent" },
                            { method: "GET", endpoint: "/v1/analytics", desc: "Get analytics data" },
                            { method: "POST", endpoint: "/v1/resume/upload", desc: "Upload resume" },
                            { method: "GET", endpoint: "/v1/resume/tailored/:jobId", desc: "Get tailored resume" },
                        ].map((row, i) => (
                            <tr key={i} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                                <td className="py-3 px-4">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-black ${row.method === 'GET' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                                        }`}>{row.method}</span>
                                </td>
                                <td className="py-3 px-4 font-mono text-xs text-slate-700 dark:text-gray-300">{row.endpoint}</td>
                                <td className="py-3 px-4 text-slate-500 dark:text-gray-400">{row.desc}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}

function WebhooksSection() {
    return (
        <>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-3">
                <Zap size={24} className="text-yellow-500" /> Webhooks
            </h2>
            <p className="text-slate-600 dark:text-gray-400 mb-6 leading-relaxed">
                Register webhook URLs to receive real-time notifications when events occur in your ScrapeMind account.
            </p>
            <CodeBlock title="Available Webhook Events" code={`POST /v1/webhooks\n{\n  "url": "https://your-app.com/webhook",\n  "events": [\n    "job.matched",           // New job matches your filters\n    "application.submitted", // Application was submitted\n    "application.viewed",    // Recruiter viewed your app\n    "interview.scheduled",   // Interview invite received\n    "agent.error",           // Agent encountered an error\n    "resume.tailored"        // Resume was tailored for a job\n  ],\n  "secret": "whsec_xxxxxxxx"  // For signature verification\n}`} />
        </>
    );
}

/* ─────────────── Section Map ─────────────── */
const sectionComponents = {
    'introduction': IntroductionSection,
    'quick-start': QuickStartSection,
    'installation': InstallationSection,
    'how-it-works': HowItWorksSection,
    'ai-engine': AIEngineSection,
    'platforms': PlatformsSection,
    'job-scraping': JobScrapingSection,
    'resume-tailoring': ResumeTailoringSection,
    'auto-apply': AutoApplySection,
    'analytics': AnalyticsSection,
    'api-keys': APIKeysSection,
    'filters': FiltersSection,
    'notifications': NotificationsSection,
    'api-overview': APIOverviewSection,
    'endpoints': EndpointsSection,
    'webhooks': WebhooksSection,
};

/* ─────────────── Main Docs Page ─────────────── */
export default function DocsPage() {
    const [activeSection, setActiveSection] = useState('introduction');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') root.classList.add('dark');
        else root.classList.remove('dark');
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    /* Navigate to a section — scroll to top for "new page" feel */
    const navigateToSection = (id) => {
        setActiveSection(id);
        setSidebarOpen(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    /* Get the active section's component */
    const ActiveSectionComponent = sectionComponents[activeSection];

    /* Find current breadcrumb info */
    const currentItem = allItems.find(item => item.id === activeSection);

    return (
        <div className="relative w-full min-h-screen bg-white dark:bg-[#030308] text-slate-900 dark:text-[#f0f0ff] font-sans overflow-x-hidden transition-colors duration-500">
            {/* ── Top Navigation Bar ── */}
            <nav className="sticky top-0 z-50 bg-white/80 dark:bg-[#030308]/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                        >
                            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                        <Link to="/" className="flex items-center gap-2.5 group">
                            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                                <Bot className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-lg font-black tracking-tight">
                                ScrapeMind <span className="text-blue-600">Docs</span>
                            </span>
                        </Link>
                    </div>
                    <div className="flex items-center gap-3">
                        <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
                            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                        </button>
                        <Link to="/" className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/5 text-sm font-bold hover:bg-slate-200 dark:hover:bg-white/10 transition-colors">
                            <ArrowLeft size={14} /> Back to Home
                        </Link>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto flex relative">
                {/* ── Sidebar ── */}
                <aside className={`fixed lg:sticky top-16 left-0 z-40 h-[calc(100vh-64px)] w-72 bg-white dark:bg-[#030308] border-r border-slate-200 dark:border-white/5 overflow-y-auto transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:block`}>
                    <div className="p-5 space-y-6">
                        {sections.map((section) => (
                            <div key={section.title}>
                                <div className="flex items-center gap-2 text-xs font-black text-slate-400 dark:text-gray-500 uppercase tracking-widest mb-3 px-3">
                                    {section.icon}
                                    {section.title}
                                </div>
                                <ul className="space-y-0.5">
                                    {section.items.map((item) => (
                                        <li key={item.id}>
                                            <button
                                                onClick={() => navigateToSection(item.id)}
                                                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeSection === item.id
                                                    ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold'
                                                    : 'text-slate-600 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                                                    }`}
                                            >
                                                <ChevronRight size={12} className={activeSection === item.id ? 'text-blue-500' : 'text-transparent'} />
                                                {item.label}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </aside>

                {/* ── Sidebar Overlay (mobile) ── */}
                {sidebarOpen && (
                    <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 lg:hidden" />
                )}

                {/* ── Main Content (only active section shown) ── */}
                <main className="flex-1 min-w-0 px-4 sm:px-8 lg:px-12 py-10 lg:py-14">
                    <div className="max-w-3xl">
                        {/* Breadcrumb */}
                        {currentItem && (
                            <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-gray-500 mb-6">
                                <span className="font-bold">Docs</span>
                                <ChevronRight size={12} />
                                <span className="font-bold">{currentItem.category}</span>
                                <ChevronRight size={12} />
                                <span className="text-slate-600 dark:text-gray-300 font-bold">{currentItem.label}</span>
                            </div>
                        )}

                        {/* Active Section Content with page transition animation */}
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeSection}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.3, ease: 'easeInOut' }}
                            >
                                {ActiveSectionComponent && <ActiveSectionComponent />}

                                {/* Prev / Next Navigation */}
                                <SectionNav currentId={activeSection} onNavigate={navigateToSection} />
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </main>
            </div>
        </div>
    );
}
