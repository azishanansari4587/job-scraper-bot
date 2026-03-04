import React from 'react';
import { Link } from 'react-router-dom';
import { Bot, ArrowLeft, Sun, Moon } from 'lucide-react';

export default function PageNav({ theme, setTheme }) {
    return (
        <nav className="sticky top-0 z-50 bg-white/80 dark:bg-[#030308]/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/5">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link to="/" className="flex items-center gap-2.5 group">
                        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                            <Bot className="w-4 h-4 text-white group-hover:animate-bounce" />
                        </div>
                        <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
                            ScrapeMind<span className="text-blue-600">AI</span>
                        </span>
                    </Link>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                        className="p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                    >
                        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                    <Link
                        to="/"
                        className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/5 text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
                    >
                        <ArrowLeft size={14} /> Back to Home
                    </Link>
                </div>
            </div>
        </nav>
    );
}
