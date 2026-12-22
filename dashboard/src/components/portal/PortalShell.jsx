import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SignedIn, SignedOut, UserButton, SignInButton } from '@clerk/clerk-react';
import { Briefcase, ShieldCheck, Globe, Menu, X, Sun, Moon, Sparkles } from 'lucide-react';

export default function PortalShell({ children, lang, setLang, theme, setTheme }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const toggleLanguage = () => {
    setLang(prev => (prev === 'en' ? 'hi' : 'en'));
  };

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const t = {
    en: {
      searchJobs: 'Search Jobs',
      buildResume: 'Build ATS Resume',
      safety: 'Safety Tips',
      neverPay: 'Never Pay for a Job',
      signIn: 'Sign In',
      dashboard: 'Dashboard',
      skipToContent: 'Skip to main content',
      rights: '© 2026 GulfJobPortal AI. Free & Trusted Jobs for UAE & GCC Seekers.',
      fraudAlert: 'Fraud Alert: Legitimate employers in UAE never charge fees for recruitment, visas, or medical tests.'
    },
    hi: {
      searchJobs: 'नौकरी खोजें',
      buildResume: 'ATS बायोडाटा बनाएं',
      safety: 'सुरक्षा टिप्स',
      neverPay: 'नौकरी के लिए कभी पैसे न दें',
      signIn: 'साइन इन करें',
      dashboard: 'डैशबोर्ड',
      skipToContent: 'मुख्य सामग्री पर जाएं',
      rights: '© 2026 GulfJobPortal AI. UAE और GCC के लिए मुफ्त और विश्वसनीय नौकरियां।',
      fraudAlert: 'सावधानी: यूएई में वैध नियोक्ता भर्ती, वीजा या मेडिकल के लिए कभी शुल्क नहीं लेते।'
    }
  }
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#080812] text-slate-900 dark:text-slate-100 font-sans">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:p-4 focus:bg-indigo-600 focus:text-white font-bold">{t.skipToContent}</a>
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-[#0f0f23]/80 backdrop-blur-md border-b border-slate-200 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25"><Briefcase size={20} /></div>
            <div>
              <span className="font-extrabold text-lg bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">GulfJobPortal</span>
              <span className="hidden sm:inline-block ml-2 px-2 py-0.5 text-[10px] font-bold uppercase rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">UAE Verified</span>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-sm font-medium hover:text-indigo-600">{t.searchJobs}</Link>
            <Link to="/resume-builder" className="text-sm font-medium hover:text-indigo-600 flex items-center gap-1.5"><Sparkles size={15} className="text-amber-500" />{t.buildResume}</Link>
            <a href="#safety-tips" className="text-sm font-medium text-emerald-600 hover:underline flex items-center gap-1"><ShieldCheck size={16} />{t.neverPay}</a>
          </nav>
          <div className="flex items-center gap-3">
            <button onClick={toggleLanguage} className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 text-xs font-bold flex items-center gap-1.5"><Globe size={14} className="text-indigo-500" /><span>{lang === 'en' ? 'हिन्दी' : 'English'}</span></button>
            <button onClick={toggleTheme} className="w-9 h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 flex items-center justify-center text-slate-700 dark:text-indigo-400">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
            <SignedOut><SignInButton mode="modal"><button className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold">{t.signIn}</button></SignInButton></SignedOut>
            <SignedIn><div className="flex items-center gap-3"><Link to="/dashboard" className="hidden sm:inline-flex px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 text-xs font-bold">{t.dashboard}</Link><UserButton afterSignOutUrl="/" /></div></SignedIn>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5">{mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}</button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden bg-white dark:bg-[#0f0f23] border-b border-slate-200 dark:border-white/10 px-4 pt-3 pb-5 space-y-3 shadow-xl">
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-semibold">{t.searchJobs}</Link>
            <Link to="/resume-builder" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-semibold flex items-center gap-2 text-indigo-600"><Sparkles size={18} />{t.buildResume}</Link>
            <SignedIn><Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-semibold bg-indigo-50 text-indigo-600">{t.dashboard}</Link></SignedIn>
          </div>
        )}
      </header>
      <main id="main-content" className="flex-1">{children}</main>
      <footer className="bg-white dark:bg-[#0b0b18] border-t border-slate-200 dark:border-white/10 pt-10 pb-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
            <ShieldCheck size={22} className="text-amber-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-amber-600 dark:text-amber-400">Important Safety Notice</h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{t.fraudAlert}</p>
            </div>
          </div>
          <div className="border-t border-slate-200 dark:border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <p>{t.rights}</p>
            <div className="flex gap-6 mt-4 sm:mt-0"><Link to="/privacy" className="hover:underline">Privacy</Link><Link to="/terms" className="hover:underline">Terms</Link></div>
          </div>
        </div>
      </footer>
    </div>
  );
}

[lang];
