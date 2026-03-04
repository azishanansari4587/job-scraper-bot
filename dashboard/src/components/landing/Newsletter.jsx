import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Send, CheckCircle, AlertCircle, Sparkles, Users, Shield, Bell, ArrowRight, Loader2 } from 'lucide-react';

export default function Newsletter() {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState('idle'); // idle | loading | success | error | duplicate
    const [message, setMessage] = useState('');
    const [subscriberCount, setSubscriberCount] = useState(null);

    useEffect(() => {
        fetch('/api/newsletter/count')
            .then(res => res.json())
            .then(data => {
                if (data.success) setSubscriberCount(data.count);
            })
            .catch(() => { });
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email.trim() || status === 'loading') return;

        setStatus('loading');
        try {
            const res = await fetch('/api/newsletter/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.trim() }),
            });
            const data = await res.json();

            if (res.status === 201) {
                setStatus('success');
                setMessage(data.message);
                if (data.subscriberCount) setSubscriberCount(data.subscriberCount);
                setEmail('');
            } else if (res.status === 409) {
                setStatus('duplicate');
                setMessage(data.error);
            } else {
                setStatus('error');
                setMessage(data.error || 'Something went wrong.');
            }
        } catch {
            setStatus('error');
            setMessage('Network error. Please try again.');
        }

        setTimeout(() => {
            if (status !== 'idle') setStatus('idle');
        }, 5000);
    };

    const trustBadges = [
        { icon: Users, text: `${subscriberCount !== null ? (subscriberCount + 50).toLocaleString() + '+' : '500+'} subscribers`, color: 'blue' },
        { icon: Shield, text: 'No spam, ever', color: 'emerald' },
        { icon: Bell, text: 'Unsubscribe anytime', color: 'purple' },
    ];

    return (
        <section className="relative py-20 md:py-32 px-4 sm:px-6 overflow-hidden">

            {/* Background Effects */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[60%] bg-gradient-to-b from-blue-600/8 dark:from-blue-600/5 to-transparent blur-[80px] rounded-full" />
                <div className="absolute bottom-0 left-1/4 w-[40%] h-[40%] bg-purple-600/8 dark:bg-purple-600/4 blur-[100px] rounded-full" />
                <div className="absolute bottom-0 right-1/4 w-[30%] h-[30%] bg-indigo-600/8 dark:bg-indigo-600/4 blur-[100px] rounded-full" />
            </div>

            <div className="max-w-5xl mx-auto relative z-10">

                {/* Main Card */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    viewport={{ once: true, margin: "-50px" }}
                    className="relative rounded-3xl md:rounded-[2rem] overflow-hidden"
                >
                    {/* Gradient Border Glow */}
                    <div className="absolute -inset-[1px] bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 rounded-3xl md:rounded-[2rem] opacity-20 group-hover:opacity-30" />

                    {/* Inner Card */}
                    <div className="relative bg-white/80 dark:bg-[#080811]/80 backdrop-blur-2xl border border-slate-200/60 dark:border-white/10 rounded-3xl md:rounded-[2rem] p-8 sm:p-10 md:p-14 lg:p-16">

                        {/* Decorative Elements */}
                        <div className="absolute top-6 right-6 md:top-10 md:right-10 opacity-[0.06] pointer-events-none">
                            <Mail className="w-32 h-32 md:w-48 md:h-48 text-blue-500" />
                        </div>
                        <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-blue-500/10 blur-[60px] rounded-full pointer-events-none" />

                        {/* Badge */}
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-black uppercase tracking-widest mb-6 md:mb-8"
                        >
                            <Sparkles size={14} fill="currentColor" /> Newsletter
                        </motion.div>

                        {/* Headlines */}
                        <div className="max-w-2xl mb-8 md:mb-10">
                            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.5rem] font-black text-slate-900 dark:text-white tracking-tighter leading-[1.1] mb-4 md:mb-6">
                                Stay ahead of the{' '}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600">
                                    career curve.
                                </span>
                            </h2>
                            <p className="text-base md:text-lg text-slate-600 dark:text-gray-400 leading-relaxed font-medium max-w-xl">
                                Get exclusive job market insights, AI automation tips, and early access to new features — delivered weekly straight to your inbox.
                            </p>
                        </div>

                        {/* Email Form */}
                        <AnimatePresence mode="wait">
                            {status === 'success' ? (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="flex items-center gap-4 p-5 sm:p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 max-w-xl"
                                >
                                    <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center shrink-0">
                                        <CheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-emerald-900 dark:text-emerald-300 text-sm sm:text-base">{message}</p>
                                        <p className="text-emerald-600 dark:text-emerald-400/70 text-xs sm:text-sm mt-1">Check your inbox for a welcome surprise.</p>
                                    </div>
                                </motion.div>
                            ) : status === 'duplicate' ? (
                                <motion.div
                                    key="duplicate"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="flex items-center gap-4 p-5 sm:p-6 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 max-w-xl"
                                >
                                    <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-500/20 flex items-center justify-center shrink-0">
                                        <AlertCircle className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-amber-900 dark:text-amber-300 text-sm sm:text-base">{message}</p>
                                        <p className="text-amber-600 dark:text-amber-400/70 text-xs sm:text-sm mt-1">You're already part of the crew!</p>
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.form
                                    key="form"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    onSubmit={handleSubmit}
                                    className="max-w-xl"
                                >
                                    <div className="flex flex-col sm:flex-row gap-3">
                                        <div className="relative flex-1">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-gray-500" />
                                            <input
                                                type="email"
                                                value={email}
                                                onChange={(e) => {
                                                    setEmail(e.target.value);
                                                    if (status === 'error') setStatus('idle');
                                                }}
                                                placeholder="you@example.com"
                                                required
                                                className="w-full pl-12 pr-4 py-4 sm:py-4.5 rounded-xl sm:rounded-2xl bg-white dark:bg-[#0a0a1a] border border-slate-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all text-slate-900 dark:text-white font-medium text-sm sm:text-base placeholder:text-slate-400 dark:placeholder:text-gray-500 shadow-sm"
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={status === 'loading'}
                                            className="w-full sm:w-auto px-7 sm:px-8 py-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black text-sm sm:text-base hover:from-blue-700 hover:to-indigo-700 transition-all flex items-center justify-center gap-2.5 shadow-xl shadow-blue-500/20 hover:shadow-blue-500/30 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed group whitespace-nowrap"
                                        >
                                            {status === 'loading' ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    Subscribing...
                                                </>
                                            ) : (
                                                <>
                                                    Subscribe <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                                                </>
                                            )}
                                        </button>
                                    </div>

                                    {/* Error Message */}
                                    <AnimatePresence>
                                        {status === 'error' && (
                                            <motion.p
                                                initial={{ opacity: 0, y: -5 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0 }}
                                                className="mt-3 text-sm text-red-500 dark:text-red-400 font-medium flex items-center gap-2"
                                            >
                                                <AlertCircle className="w-4 h-4 shrink-0" />
                                                {message}
                                            </motion.p>
                                        )}
                                    </AnimatePresence>
                                </motion.form>
                            )}
                        </AnimatePresence>

                        {/* Trust Badges */}
                        <div className="mt-8 md:mt-10 flex flex-wrap gap-4 md:gap-6">
                            {trustBadges.map((badge, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 10 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 * i }}
                                    viewport={{ once: true }}
                                    className="flex items-center gap-2.5"
                                >
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${badge.color === 'blue'
                                        ? 'bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400'
                                        : badge.color === 'emerald'
                                            ? 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                            : 'bg-purple-100 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400'
                                        }`}>
                                        <badge.icon className="w-4 h-4" />
                                    </div>
                                    <span className="text-sm font-bold text-slate-500 dark:text-gray-400">{badge.text}</span>
                                </motion.div>
                            ))}
                        </div>

                        {/* Decorative line */}
                        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500/30 to-transparent" />
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
