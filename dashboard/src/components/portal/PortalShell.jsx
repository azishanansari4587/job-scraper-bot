import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SignInButton, SignUpButton, SignedIn, SignedOut, UserButton } from '@clerk/clerk-react';
import { Briefcase } from 'lucide-react';

/** Shared page frame for the public job portal: top bar + footer. */
export default function PortalShell({ children }) {
    // Portal is light by default; honour the theme the user already chose elsewhere.
    useEffect(() => {
        document.documentElement.classList.toggle('dark', localStorage.getItem('theme') === 'dark');
    }, []);

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0b0b16] dark:text-slate-100">
            <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur dark:border-white/10 dark:bg-[#0b0b16]/80">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
                    <Link to="/" className="flex items-center gap-2 font-bold text-lg">
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white"><Briefcase size={18} /></span>
                        Gulf Job Hub
                    </Link>
                    <nav className="flex items-center gap-2 sm:gap-4 text-sm font-medium">
                        <Link to="/jobs" className="hidden sm:block hover:text-indigo-600">Jobs</Link>
                        <Link to="/dashboard?tab=builder" className="hidden sm:block hover:text-indigo-600">Resume Builder</Link>
                        <SignedOut>
                            <SignInButton mode="modal"><button className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-white/10">Sign in</button></SignInButton>
                            <SignUpButton mode="modal"><button className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">Sign up free</button></SignUpButton>
                        </SignedOut>
                        <SignedIn>
                            <Link to="/dashboard" className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">My dashboard</Link>
                            <UserButton afterSignOutUrl="/" />
                        </SignedIn>
                    </nav>
                </div>
            </header>
            {children}
            <footer className="mt-16 border-t border-slate-200 px-4 py-8 text-center text-sm text-slate-500 dark:border-white/10">
                Jobs are collected from public UAE and Gulf job sites. Always check an employer before sharing documents, and never pay to get a job.
            </footer>
        </div>
    );
}
