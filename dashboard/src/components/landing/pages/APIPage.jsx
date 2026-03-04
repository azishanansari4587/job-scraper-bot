import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Terminal, Copy, Check, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageNav from './PageNav';
import Footer from '../Footer';

export default function APIPage() {
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') root.classList.add('dark');
        else root.classList.remove('dark');
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => window.scrollTo(0, 0), []);

    const codeSnippet = `curl -X POST https://api.scrapemind.ai/v1/jobs/scrape \\
  -H "Authorization: Bearer sk_live_your_token_here" \\
  -H "Content-Type: application/json" \\
  -d '{
    "keyword": "Frontend Developer",
    "location": "Remote",
    "platforms": ["LinkedIn", "Indeed"]
  }'`;

    const handleCopy = () => {
        navigator.clipboard.writeText(codeSnippet);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#030308] font-sans selection:bg-cyan-500/30 transition-colors duration-500">
            <PageNav theme={theme} setTheme={setTheme} />

            <main className="pt-24 pb-16 overflow-hidden relative">
                <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-cyan-600/10 dark:bg-cyan-600/5 blur-[120px] rounded-full pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-600/10 dark:bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-12 lg:gap-20 relative z-10 mb-20">
                    <div className="flex-1 text-center lg:text-left">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 text-xs font-black uppercase tracking-widest mb-6"
                        >
                            Developer API
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white mb-6 tracking-tight"
                        >
                            Build powerful <br className="hidden lg:block" />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">career automation</span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-lg text-slate-600 dark:text-gray-400 max-w-xl mx-auto lg:mx-0 font-medium mb-8"
                        >
                            Integrate our heuristic scraping engine, AI resume tailoring, and auto-apply infrastructure directly into your own app or workflow.
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
                        >
                            <Link to="/docs" className="w-full sm:w-auto px-8 py-4 rounded-xl md:rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black text-sm sm:text-base hover:scale-105 active:scale-95 transition-all shadow-xl flex items-center justify-center gap-2">
                                Read the Docs <ArrowRight className="w-4 h-4" />
                            </Link>
                            <button className="w-full sm:w-auto px-8 py-4 rounded-xl md:rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-white font-bold text-sm sm:text-base hover:bg-slate-50 dark:hover:bg-white/10 transition-all shadow-lg shadow-slate-200/50 dark:shadow-none flex items-center justify-center gap-2">
                                Get API Key
                            </button>
                        </motion.div>
                    </div>

                    {/* Code Terminal Snippet */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 }}
                        className="flex-1 w-full max-w-2xl"
                    >
                        <div className="rounded-2xl bg-[#0d1117] border border-white/10 shadow-2xl overflow-hidden font-mono text-sm">
                            <div className="flex items-center justify-between px-4 py-3 bg-white/5 border-b border-white/5">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-red-500/80" />
                                    <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                                    <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                                </div>
                                <div className="text-slate-400 text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                                    <Terminal className="w-3 h-3" /> POST /v1/jobs/scrape
                                </div>
                                <button onClick={handleCopy} className="text-slate-400 hover:text-white transition-colors">
                                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                                </button>
                            </div>
                            <div className="p-6 overflow-x-auto text-cyan-400 leading-relaxed">
                                <pre>
                                    <code>{codeSnippet}</code>
                                </pre>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
