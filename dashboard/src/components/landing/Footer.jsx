import React from 'react';
import { motion } from 'framer-motion';
import { Bot, Twitter, Github, Linkedin, Mail, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
    return (
        <footer className="relative pt-16 md:pt-24 pb-8 md:pb-12 border-t border-slate-200 dark:border-white/5 bg-white dark:bg-[#030308] overflow-hidden transition-colors duration-500">
            {/* Background Glows */}
            <div className="absolute top-0 left-1/4 w-[400px] md:w-[600px] h-[300px] md:h-[400px] bg-blue-600/10 dark:bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-[300px] md:w-[500px] h-[200px] md:h-[300px] bg-purple-600/10 dark:bg-purple-600/5 blur-[120px] rounded-full pointer-events-none" />

            <div className="px-4 sm:px-6 mx-auto max-w-7xl relative z-10">

                {/* Simple CTA Banner */}
                <div className="relative p-6 sm:p-8 md:p-10 rounded-2xl md:rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 mb-12 md:mb-20 overflow-hidden group">
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div>
                            <h3 className="text-xl sm:text-2xl md:text-3xl font-black text-white mb-2 leading-tight">
                                Ready to let AI handle your job hunt?
                            </h3>
                            <p className="text-blue-100 text-sm md:text-base max-w-md">
                                Join thousands of professionals already automating their career growth.
                            </p>
                        </div>
                        <button className="w-full md:w-auto px-8 py-4 rounded-2xl bg-white text-blue-600 font-black text-sm sm:text-base hover:scale-105 active:scale-95 transition-all shadow-xl flex items-center justify-center gap-2 whitespace-nowrap">
                            Get Started Free <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Footer Grid */}
                <div className="grid grid-cols-1 gap-10 md:gap-16 md:grid-cols-12 mb-12 md:mb-20">
                    {/* Brand Section */}
                    <div className="col-span-1 md:col-span-5">
                        <Link to="/" className="inline-flex items-center gap-3 mb-6 md:mb-8 group">
                            <div className="relative flex items-center justify-center w-11 h-11 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 shadow-xl group-hover:rotate-12 transition-all duration-300">
                                <Bot className="w-5 h-5 md:w-6 md:h-6 text-white" />
                            </div>
                            <span className="text-xl md:text-2xl font-black tracking-tighter text-slate-900 dark:text-white">
                                ScrapeMind<span className="text-blue-600 dark:text-blue-400">AI</span>
                            </span>
                        </Link>
                        <p className="mb-8 md:mb-10 text-base md:text-lg leading-relaxed text-slate-600 dark:text-gray-400 max-w-sm font-medium">
                            Empowering the next generation of talent with AI-driven automation. Set your goals once, let our agents handle the rest.
                        </p>

                        {/* Social Icons */}
                        <div className="flex gap-3">
                            {[
                                { icon: Twitter, color: 'hover:text-sky-500 hover:bg-sky-500/10' },
                                { icon: Github, color: 'hover:text-slate-900 dark:hover:text-white hover:bg-slate-500/10' },
                                { icon: Linkedin, color: 'hover:text-blue-600 hover:bg-blue-600/10' },
                                { icon: Mail, color: 'hover:text-emerald-500 hover:bg-emerald-500/10' }
                            ].map((Social, idx) => (
                                <a key={idx} href="#" className={`flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-gray-400 ${Social.color} transition-all duration-300 transform hover:-translate-y-1`}>
                                    <Social.icon className="w-4 h-4 md:w-5 md:h-5" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Links Matrix */}
                    <div className="col-span-1 md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 md:gap-10">
                        {[
                            {
                                title: 'Product', links: [
                                    { name: 'Features', path: '/features' },
                                    { name: 'Pricing', path: '/pricing' },
                                    { name: 'Integrations', path: '/integrations' },
                                    { name: 'Changelog', path: '/changelog' }
                                ]
                            },
                            {
                                title: 'Support', links: [
                                    { name: 'Docs', path: '/docs' },
                                    { name: 'Help Center', path: '/help' },
                                    { name: 'API', path: '/api' },
                                    { name: 'Community', path: '/community' }
                                ]
                            },
                            {
                                title: 'Legal', links: [
                                    { name: 'Privacy', path: '/privacy' },
                                    { name: 'Terms', path: '/terms' },
                                    { name: 'Cookie', path: '/cookie' }
                                ]
                            }
                        ].map((section) => (
                            <div key={section.title}>
                                <h4 className="mb-5 md:mb-8 text-xs font-black tracking-[0.2em] text-slate-400 dark:text-gray-500 uppercase">{section.title}</h4>
                                <ul className="space-y-3 md:space-y-4">
                                    {section.links.map((link) => (
                                        <li key={link.name}>
                                            <Link to={link.path} className="group flex items-center text-sm md:text-[15px] text-slate-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-white transition-all font-bold">
                                                <ArrowRight className="w-0 h-4 opacity-0 -ml-4 group-hover:w-4 group-hover:opacity-100 group-hover:ml-0 transition-all mr-2 text-blue-500" />
                                                {link.name}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-6 md:pt-8 border-t border-slate-200 dark:border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 md:gap-8">
                    <div className="flex items-center gap-4 md:gap-6">
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-gray-500 font-bold">
                            &copy; {new Date().getFullYear()} ScrapeMind AI.
                        </p>
                        <div className="hidden sm:flex items-center gap-2 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            All Systems Nominal
                        </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs sm:text-sm font-bold text-slate-400 dark:text-gray-500">
                        <span>Built with</span>
                        <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                            className="text-red-500"
                        >
                            ❤️
                        </motion.div>
                        <span>by Mohammad Zishan Ansari</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}