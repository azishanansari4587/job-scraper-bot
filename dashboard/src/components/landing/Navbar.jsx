import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SignInButton, SignUpButton, useUser, UserButton } from '@clerk/clerk-react';
import { Bot, Menu, X, Sun, Moon, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar() {
    const { isSignedIn } = useUser();
    const [isOpen, setIsOpen] = useState(false);
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

    const navLinks = [
        { name: 'Features', href: '#features' },
        { name: 'Pricing', href: '#pricing' },
        { name: 'Docs', href: '/docs' },
    ];

    return (
        <motion.nav
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            className={`fixed top-0 left-0 right-0 z-[110] transition-all duration-500 ${scrolled ? 'py-3' : 'py-5'
                }`}
        >
            <div className={`mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8`}>
                <div className={`relative flex items-center justify-between w-full transition-all duration-500 rounded-2xl px-5 py-2 ${scrolled
                    ? 'bg-white/80 dark:bg-[#080811]/80 backdrop-blur-2xl border border-slate-200/50 dark:border-white/10 shadow-2xl shadow-blue-500/10'
                    : 'bg-transparent border border-transparent'
                    }`}>

                    {/* Logo Section */}
                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 shadow-xl group-hover:rotate-[10deg] transition-all duration-300 overflow-hidden">
                            <Bot className="w-6 h-6 text-white relative z-10" />
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform" />
                        </div>
                        <span className="text-xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-1">
                            ScrapeMind <span className="text-blue-600 dark:text-blue-400">AI</span>
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-2 bg-slate-100/50 dark:bg-white/5 rounded-full px-2 py-1 border border-slate-200/50 dark:border-white/5">
                        {navLinks.map((link) => (
                            <a
                                key={link.name}
                                href={link.href}
                                className="px-5 py-2 text-sm font-bold text-slate-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-white transition-all rounded-full hover:bg-white dark:hover:bg-white/10"
                            >
                                {link.name}
                            </a>
                        ))}
                    </div>

                    {/* Right Side: Action Center */}
                    <div className="flex items-center gap-2">
                        {/* Theme Toggle - Enhanced */}
                        <button
                            onClick={toggleTheme}
                            className="p-2.5 rounded-xl text-slate-600 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors relative group overflow-hidden"
                        >
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={theme}
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    exit={{ y: -20, opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
                                </motion.div>
                            </AnimatePresence>
                        </button>

                        <div className="hidden md:flex items-center gap-4 ml-2 border-l border-slate-200 dark:border-white/10 pl-4">
                            {isSignedIn ? (
                                <div className="flex items-center gap-4">
                                    <Link to="/dashboard" className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/30 transition-all active:scale-95">
                                        <Sparkles size={16} />
                                        Dashboard
                                    </Link>
                                    <div className="p-0.5 rounded-full bg-gradient-to-r from-blue-500 to-purple-500">
                                        <div className="bg-white dark:bg-[#030308] rounded-full p-0.5">
                                            <UserButton afterSignOutUrl="/" />
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center gap-3">
                                    <SignInButton mode="modal">
                                        <button className="px-4 py-2 text-sm font-bold text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                                            Sign In
                                        </button>
                                    </SignInButton>
                                    <SignUpButton mode="modal">
                                        <button className="px-6 py-2.5 text-sm font-black text-white bg-slate-900 dark:bg-white dark:text-black rounded-xl hover:scale-105 active:scale-95 transition-all shadow-xl">
                                            Start Free
                                        </button>
                                    </SignUpButton>
                                </div>
                            )}
                        </div>

                        {/* Mobile Toggle */}
                        <button
                            className="md:hidden p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-gray-400"
                            onClick={() => setIsOpen(!isOpen)}
                        >
                            {isOpen ? <X size={22} /> : <Menu size={22} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu - Improved Animation */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden mt-2 px-4 overflow-hidden"
                    >
                        <div className="p-6 bg-white dark:bg-[#080811] border border-slate-200 dark:border-white/10 rounded-3xl shadow-2xl backdrop-blur-3xl">
                            <div className="flex flex-col gap-4">
                                {navLinks.map((link) => (
                                    <a
                                        key={link.name}
                                        href={link.href}
                                        onClick={() => setIsOpen(false)}
                                        className="text-lg font-bold text-slate-700 dark:text-gray-300 p-3 hover:bg-blue-50 dark:hover:bg-white/5 rounded-2xl transition-all"
                                    >
                                        {link.name}
                                    </a>
                                ))}
                                <div className="h-px bg-slate-200 dark:bg-white/10 my-2" />
                                {isSignedIn ? (
                                    <Link to="/dashboard" className="w-full text-center py-4 rounded-2xl bg-blue-600 text-white font-black text-lg shadow-lg">
                                        Open Dashboard
                                    </Link>
                                ) : (
                                    <div className="grid grid-cols-2 gap-3">
                                        <SignInButton mode="modal">
                                            <button className="py-4 font-bold text-slate-700 dark:text-white bg-slate-100 dark:bg-white/5 rounded-2xl">Sign In</button>
                                        </SignInButton>
                                        <SignUpButton mode="modal">
                                            <button className="py-4 font-bold text-white bg-blue-600 rounded-2xl shadow-lg shadow-blue-500/20">Join Now</button>
                                        </SignUpButton>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.nav>
    );
}