import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useClerk, useUser } from '@clerk/clerk-react';
import { ArrowLeft, Building2, ExternalLink, FileText, MapPin, ShieldCheck } from 'lucide-react';
import PortalShell from './PortalShell';
import JobBadges, { timeAgo } from './JobBadges';
import { fetchPublicJob, prepareJobApplication } from '../../services/api';

export default function PublicJobDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isSignedIn } = useUser();
    const { openSignIn } = useClerk();
    const [job, setJob] = useState(null);
    const [state, setState] = useState('loading'); // loading | ready | missing
    const [applying, setApplying] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchPublicJob(id).then((r) => { setJob(r.data); setState('ready'); }).catch(() => setState('missing'));
    }, [id]);

    const apply = async () => {
        if (!isSignedIn) return openSignIn({ forceRedirectUrl: window.location.pathname });
        setApplying(true); setMessage('');
        try {
            await prepareJobApplication(id); // builds a tailored CV + cover letter draft for review
            navigate('/dashboard?tab=applications');
        } catch (err) {
            const needsProfile = err.response?.status === 400;
            if (needsProfile) return navigate('/dashboard?tab=resume'); // finish profile first, then apply again
            setMessage(err.response?.data?.error || 'Something went wrong. Please try again.');
        } finally {
            setApplying(false);
        }
    };

    return (
        <PortalShell>
            <main className="mx-auto max-w-5xl px-4 py-8">
                <Link to="/jobs" className="mb-6 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600"><ArrowLeft size={16} /> All jobs</Link>

                {state === 'loading' && <p className="text-slate-500">Loading…</p>}
                {state === 'missing' && <p className="rounded-xl bg-white p-8 text-center dark:bg-white/5">This job is no longer available. <Link to="/jobs" className="text-indigo-600 underline">See other jobs</Link></p>}

                {state === 'ready' && (
                    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                        <article className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-white/5 sm:p-8">
                            <h1 className="text-2xl font-bold sm:text-3xl">{job.title}</h1>
                            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600 dark:text-slate-300">
                                <span className="flex items-center gap-1"><Building2 size={16} /> {job.company}</span>
                                <span className="flex items-center gap-1"><MapPin size={16} /> {job.location}</span>
                                <span>Posted {timeAgo(job.createdAt)}</span>
                            </p>
                            <div className="mt-4"><JobBadges job={job} /></div>
                            <h2 className="mt-8 text-lg font-semibold">Job description</h2>
                            <p className="mt-2 whitespace-pre-line leading-relaxed text-slate-700 dark:text-slate-300">
                                {job.description || 'The employer has not shared more details here. Open the original posting for the full description.'}
                            </p>
                        </article>

                        <aside className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-white/5 lg:sticky lg:top-24">
                            <button onClick={apply} disabled={applying}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
                                <FileText size={18} /> {applying ? 'Preparing your CV…' : isSignedIn ? 'Apply with ATS resume' : 'Sign in to apply'}
                            </button>
                            {message && <p className="text-sm text-red-600">{message}</p>}
                            <p className="text-xs text-slate-500">We write a CV and cover letter tailored to this job. You review it before anything is sent.</p>
                            <a href={job.jobLink} target="_blank" rel="noopener noreferrer nofollow"
                                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 py-3 text-sm font-medium hover:border-indigo-400 dark:border-white/20">
                                <ExternalLink size={16} /> View original posting
                            </a>
                            <p className="flex items-start gap-2 text-xs text-slate-500"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" /> Real employers never ask for money to give you a job.</p>
                        </aside>
                    </div>
                )}
            </main>
        </PortalShell>
    );
}
