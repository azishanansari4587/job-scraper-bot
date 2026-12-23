import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { SignInButton, SignUpButton, SignedIn, SignedOut, UserButton } from '@clerk/clerk-react';
import { Briefcase, Menu, Moon, Sun, X } from 'lucide-react';
import { PortalContext, makeT } from './PortalContext';

const read = (key, fallback) => { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* private mode: keep going */ } };

/** Frame shared by all public portal pages: top bar, language + theme switch, footer. */
export default function PortalShell({ children }) {
    const [lang, setLang] = useState(() => read('portal-lang', 'en'));
    const [theme, setTheme] = useState(() => read('theme', 'light'));
    const [open, setOpen] = useState(false);
    const t = useMemo(() => makeT(lang), [lang]);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
        write('theme', theme);
    }, [theme]);
    useEffect(() => { write('portal-lang', lang); document.documentElement.lang = lang; }, [lang]);

    const link = 'rounded-lg px-3 py-2 text-sm font-medium text-soft hover:text-brand-600 aria-[current=page]:text-brand-600';
    const iconBtn = 'grid h-11 w-11 place-items-center rounded-xl text-soft hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-brand-500';

    return (
        <PortalContext.Provider value={{ lang, t }}>
            <div className="min-h-screen bg-surface text-ink">
                <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white">{t.skip}</a>
                <header className="sticky top-0 z-30 border-b border-line bg-card/90 backdrop-blur">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4">
                        <Link to="/" className="flex items-center gap-2 text-lg font-bold">
                            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white"><Briefcase size={18} aria-hidden="true" /></span>
                            Gulf Job Hub
                        </Link>
                        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
                            <NavLink to="/jobs" className={link}>{t.jobs}</NavLink>
                            <NavLink to="/dashboard?tab=builder" className={link}>{t.resume}</NavLink>
                        </nav>
                        <div className="flex items-center gap-1">
                            <button onClick={() => setLang(lang === 'en' ? 'hi' : 'en')} aria-label="English / हिन्दी" className={`${iconBtn} w-auto px-3 text-sm font-semibold`}>{lang === 'en' ? 'हिं' : 'EN'}</button>
                            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={t.theme} className={iconBtn}>
                                {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
                            </button>
                            <div className="ml-1 hidden items-center gap-2 md:flex">
                                <SignedOut>
                                    <SignInButton mode="modal"><button className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-brand-50 dark:hover:bg-white/10">{t.signIn}</button></SignInButton>
                                    <SignUpButton mode="modal"><button className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">{t.signUp}</button></SignUpButton>
                                </SignedOut>
                                <SignedIn>
                                    <Link to="/dashboard" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">{t.dashboard}</Link>
                                    <UserButton />
                                </SignedIn>
                            </div>
                            <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label={t.menu} className={`${iconBtn} md:hidden`}>
                                {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
                            </button>
                        </div>
                    </div>
                    {open && (
                        <nav id="mobile-menu" aria-label="Mobile" className="flex flex-col gap-1 border-t border-line bg-card px-4 py-3 md:hidden">
                            <Link onClick={() => setOpen(false)} to="/jobs" className="rounded-xl px-3 py-3 text-base font-medium">{t.jobs}</Link>
                            <Link onClick={() => setOpen(false)} to="/dashboard?tab=builder" className="rounded-xl px-3 py-3 text-base font-medium">{t.resume}</Link>
                            <SignedOut>
                                <SignInButton mode="modal"><button className="rounded-xl px-3 py-3 text-left text-base font-medium">{t.signIn}</button></SignInButton>
                                <SignUpButton mode="modal"><button className="rounded-xl bg-brand-600 px-3 py-3 text-base font-semibold text-white">{t.signUp}</button></SignUpButton>
                            </SignedOut>
                            <SignedIn><Link to="/dashboard" className="rounded-xl bg-brand-600 px-3 py-3 text-center text-base font-semibold text-white">{t.dashboard}</Link></SignedIn>
                        </nav>
                    )}
                </header>
                <div id="main">{children}</div>
                <footer className="mt-16 border-t border-line px-4 py-8 text-center text-sm text-soft">{t.footer}</footer>
            </div>
        </PortalContext.Provider>
    );
}
