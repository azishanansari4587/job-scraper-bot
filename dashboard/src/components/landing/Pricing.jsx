import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X, Zap, Star, Crown, ArrowRight, Sparkles } from 'lucide-react';

const plans = [
    {
        name: "Starter",
        icon: <Zap className="w-5 h-5" />,
        description: "Perfect for job seekers getting started with automation.",
        monthlyPrice: 0,
        yearlyPrice: 0,
        color: "slate",
        popular: false,
        cta: "Get Started Free",
        features: [
            { text: "5 job applications / day", included: true },
            { text: "1 platform (LinkedIn)", included: true },
            { text: "Basic AI filters", included: true },
            { text: "Email notifications", included: true },
            { text: "Resume tailoring", included: false },
            { text: "Analytics dashboard", included: false },
            { text: "Priority support", included: false },
            { text: "API access", included: false },
        ]
    },
    {
        name: "Pro",
        icon: <Star className="w-5 h-5" />,
        description: "For serious job hunters who want maximum reach and AI power.",
        monthlyPrice: 29,
        yearlyPrice: 19,
        color: "blue",
        popular: true,
        cta: "Start 7-Day Free Trial",
        features: [
            { text: "Unlimited applications / day", included: true },
            { text: "All 6 platforms", included: true },
            { text: "Advanced AI filters", included: true },
            { text: "Email + Slack notifications", included: true },
            { text: "AI resume tailoring", included: true },
            { text: "Full analytics dashboard", included: true },
            { text: "Priority email support", included: true },
            { text: "API access", included: false },
        ]
    },
    {
        name: "Enterprise",
        icon: <Crown className="w-5 h-5" />,
        description: "For teams and agencies managing multiple candidates at scale.",
        monthlyPrice: 99,
        yearlyPrice: 79,
        color: "purple",
        popular: false,
        cta: "Contact Sales",
        features: [
            { text: "Unlimited everything", included: true },
            { text: "All platforms + custom", included: true },
            { text: "Custom AI models", included: true },
            { text: "All notification channels", included: true },
            { text: "AI resume + cover letter", included: true },
            { text: "Advanced analytics + export", included: true },
            { text: "Dedicated account manager", included: true },
            { text: "Full API + webhooks", included: true },
        ]
    }
];

const cardStyles = {
    slate: {
        border: "border-slate-200 dark:border-white/10",
        iconBg: "bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300",
        ctaBtn: "bg-slate-900 dark:bg-white/10 text-white hover:bg-slate-800 dark:hover:bg-white/20",
    },
    blue: {
        border: "border-blue-500/30 dark:border-blue-500/30",
        iconBg: "bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400",
        ctaBtn: "bg-blue-600 text-white hover:bg-blue-700 shadow-xl shadow-blue-500/20",
    },
    purple: {
        border: "border-purple-500/20 dark:border-purple-500/20",
        iconBg: "bg-purple-100 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400",
        ctaBtn: "bg-purple-600 text-white hover:bg-purple-700 shadow-xl shadow-purple-500/20",
    },
};

export default function Pricing() {
    const [isYearly, setIsYearly] = useState(false);

    return (
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Section Header */}
            <div className="mb-12 md:mb-16 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 text-xs font-black uppercase tracking-widest mb-6"
                >
                    <Sparkles size={14} fill="currentColor" /> Pricing
                </motion.div>
                <motion.h2
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white mb-6 tracking-tighter leading-tight"
                >
                    Simple, transparent <br className="hidden sm:block" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-blue-500 to-indigo-600">pricing.</span>
                </motion.h2>
                <p className="max-w-2xl mx-auto text-base md:text-lg text-slate-600 dark:text-gray-400 font-medium leading-relaxed mb-10">
                    Start free. Upgrade when you're ready. Cancel anytime. No hidden fees.
                </p>

                {/* Monthly / Yearly Toggle */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="inline-flex items-center gap-3 p-1.5 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10"
                >
                    <button
                        onClick={() => setIsYearly(false)}
                        className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${!isYearly
                                ? 'bg-white dark:bg-white/10 text-slate-900 dark:text-white shadow-md'
                                : 'text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-gray-300'
                            }`}
                    >
                        Monthly
                    </button>
                    <button
                        onClick={() => setIsYearly(true)}
                        className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all flex items-center gap-2 ${isYearly
                                ? 'bg-white dark:bg-white/10 text-slate-900 dark:text-white shadow-md'
                                : 'text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-gray-300'
                            }`}
                    >
                        Yearly
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase">
                            Save 35%
                        </span>
                    </button>
                </motion.div>
            </div>

            {/* Pricing Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-start">
                {plans.map((plan, i) => (
                    <motion.div
                        key={plan.name}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1, duration: 0.5 }}
                        viewport={{ once: true, margin: "-50px" }}
                        className={`relative group rounded-2xl md:rounded-3xl border bg-white dark:bg-[#080811] ${cardStyles[plan.color].border} p-6 sm:p-8 transition-all duration-500 hover:-translate-y-1 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)] dark:shadow-none ${plan.popular ? 'md:scale-105 md:z-10' : ''
                            }`}
                    >
                        {/* Popular Badge */}
                        {plan.popular && (
                            <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                                <span className="px-4 py-1.5 rounded-full bg-blue-600 text-white text-xs font-black uppercase tracking-widest shadow-lg shadow-blue-500/30">
                                    Most Popular
                                </span>
                            </div>
                        )}

                        {/* Plan Header */}
                        <div className="mb-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className={`p-2.5 rounded-xl ${cardStyles[plan.color].iconBg}`}>
                                    {plan.icon}
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{plan.name}</h3>
                            </div>
                            <p className="text-sm text-slate-500 dark:text-gray-400 leading-relaxed">
                                {plan.description}
                            </p>
                        </div>

                        {/* Price */}
                        <div className="mb-8">
                            <div className="flex items-end gap-1">
                                <span className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
                                    ${isYearly ? plan.yearlyPrice : plan.monthlyPrice}
                                </span>
                                <span className="text-slate-400 dark:text-gray-500 font-bold mb-1.5">
                                    / mo
                                </span>
                            </div>
                            {isYearly && plan.monthlyPrice > 0 && (
                                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold mt-2">
                                    Billed ${plan.yearlyPrice * 12}/year — Save ${(plan.monthlyPrice - plan.yearlyPrice) * 12}/year
                                </p>
                            )}
                            {plan.monthlyPrice === 0 && (
                                <p className="text-xs text-slate-400 dark:text-gray-500 font-bold mt-2">
                                    Free forever. No credit card required.
                                </p>
                            )}
                        </div>

                        {/* CTA Button */}
                        <button className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 group/btn mb-8 ${cardStyles[plan.color].ctaBtn}`}>
                            {plan.cta}
                            <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                        </button>

                        {/* Divider */}
                        <div className="h-px bg-slate-200 dark:bg-white/5 mb-6" />

                        {/* Features List */}
                        <ul className="space-y-3.5">
                            {plan.features.map((feature, j) => (
                                <li key={j} className={`flex items-start gap-3 text-sm ${feature.included
                                        ? 'text-slate-700 dark:text-gray-300'
                                        : 'text-slate-300 dark:text-gray-600'
                                    }`}>
                                    {feature.included ? (
                                        <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                                    ) : (
                                        <X className="w-4 h-4 text-slate-300 dark:text-gray-600 shrink-0 mt-0.5" />
                                    )}
                                    <span className={feature.included ? 'font-medium' : 'line-through'}>
                                        {feature.text}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                ))}
            </div>

            {/* Bottom Trust Text */}
            <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="text-center text-sm text-slate-400 dark:text-gray-500 mt-12 md:mt-16 font-medium"
            >
                🔒 Secured by Stripe. 256-bit SSL encryption. Cancel anytime with one click.
            </motion.p>
        </div>
    );
}
