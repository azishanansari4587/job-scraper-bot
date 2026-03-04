import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HelpCircle, ChevronDown } from 'lucide-react';
import PageNav from './PageNav';
import Pricing from '../Pricing';
import Footer from '../Footer';

const faqs = [
    {
        q: "What's included in the Free tier?",
        a: "The Starter tier gives you 50 basic web scrapes per month across up to 2 platforms (e.g., LinkedIn, Indeed). You also get basic AI resume tailoring and a unified dashboard to track standard analytics."
    },
    {
        q: "Can I use the API on the Free tier?",
        a: "No, the REST API is reserved for Pro and Enterprise users. Pro users get generous rate limits and full programmatic access to trigger agents and pull job feeds."
    },
    {
        q: "What happens if I cross my scraping limit?",
        a: "Your agent will automatically pause and notify you. You can either wait until your billing cycle resets next month, or instantly upgrade your tier from the billing dashboard."
    },
    {
        q: "Does Auto-Apply guarantee interviews?",
        a: "No AI can guarantee interviews, but our system statistically improves your chances by tailoring your resume to score 90%+ on ATS before submitting the application instantly when the job is posted."
    },
    {
        q: "Can I cancel my subscription anytime?",
        a: "Yes, you can cancel your subscription from your account settings at any time. You'll retain access to Pro features until the end of your billing cycle."
    }
];

export default function PricingPage() {
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
    const [openFaq, setOpenFaq] = useState(null);

    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') root.classList.add('dark');
        else root.classList.remove('dark');
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => window.scrollTo(0, 0), []);

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#030308] font-sans selection:bg-purple-500/30 transition-colors duration-500">
            <PageNav theme={theme} setTheme={setTheme} />

            <main className="pt-24 pb-16 overflow-hidden relative">
                {/* Background Glows */}
                <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-purple-600/10 dark:bg-purple-600/5 blur-[120px] rounded-full pointer-events-none" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 text-xs font-black uppercase tracking-widest mb-8"
                    >
                        Pricing
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white mb-6 tracking-tight"
                    >
                        Simple, transparent <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">pricing for everyone</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-lg md:text-xl text-slate-600 dark:text-gray-400 max-w-2xl mx-auto font-medium mb-12"
                    >
                        Whether you're casually looking or aggressively hunting, we have a plan designed to give you an unfair advantage.
                    </motion.p>
                </div>

                <div className="relative z-10 w-full mb-24">
                    {/* Reuse Pricing Component. NOTE: Needs CSS reset to look good standalone since it has intrinsic padding in LandingPage. We wrap it nicely. */}
                    <div className="scale-95 sm:scale-100 origin-top">
                        <Pricing />
                    </div>
                </div>

                {/* FAQ Section */}
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="flex items-center justify-center gap-3 mb-10">
                        <div className="p-3 rounded-xl bg-slate-200/50 dark:bg-white/5 text-slate-700 dark:text-white">
                            <HelpCircle className="w-6 h-6" />
                        </div>
                        <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                            Frequently Asked Questions
                        </h2>
                    </div>

                    <div className="space-y-4">
                        {faqs.map((faq, index) => (
                            <div
                                key={index}
                                className={`rounded-2xl border transition-all duration-300 ${openFaq === index
                                        ? 'border-purple-500/30 bg-white dark:bg-white/[0.04] shadow-lg shadow-purple-500/5'
                                        : 'border-slate-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02] hover:border-slate-300 dark:hover:border-white/20'
                                    }`}
                            >
                                <button
                                    className="w-full text-left px-5 sm:px-6 py-5 flex items-center justify-between gap-4 focus:outline-none"
                                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                                >
                                    <span className="font-bold text-slate-900 dark:text-white sm:text-lg">{faq.q}</span>
                                    <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-300 shrink-0 ${openFaq === index ? 'rotate-180 text-purple-500' : ''}`} />
                                </button>

                                <div
                                    className={`overflow-hidden transition-all duration-300 px-5 sm:px-6`}
                                    style={{
                                        maxHeight: openFaq === index ? '200px' : '0',
                                        opacity: openFaq === index ? 1 : 0,
                                        paddingBottom: openFaq === index ? '1.25rem' : '0'
                                    }}
                                >
                                    <p className="text-sm sm:text-base text-slate-600 dark:text-gray-400 leading-relaxed pt-2 border-t border-slate-100 dark:border-white/5">
                                        {faq.a}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
