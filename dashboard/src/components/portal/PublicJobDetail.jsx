import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useClerk, useUser } from '@clerk/clerk-react';
import { ArrowLeft, Briefcase, Building2, Clock, ExternalLink, FileText, MapPin, ShieldCheck, Wallet, BadgeCheck } from 'lucide-react';
import PortalShell from './PortalShell';
import { usePortal } from './PortalContext';
import JobBadges, { useTimeAgo } from './JobBadges';
import JobCard from './JobCard';
import { fetchPublicJob, fetchPublicJobs, prepareJobApplication } from '../../services/api';

function Fact({ icon: Icon, label, value }) {
    return (
        <div className="flex items-start gap-3 rounded-xl bg-surface p-3">
            <Icon size={18} className="mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
            <div><dt className="text-xs text-soft">{label}</dt><dd className="font-medium">{value}</dd></div>
        </div>
    );
}

function Detail() {
    const { t } = usePortal();
    const ago = useTimeAgo();
    const { id } = useParams();
    const navigate = useNavigate();
    const { isSignedIn } = useUser();
    const { openSignIn } = useClerk();
    const [job, setJob] = useState(null);
    const [similar, setSimilar] = useState([]);
    const [state, setState] = useState('loading'); // loading | ready | missing
    const [applying, setApplying] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        setState('loading'); window.scrollTo(0, 0);
        fetchPublicJob(id).then((r) => {
            setJob(r.data); setState('ready');
            fetchPublicJobs({ subCategory: r.data.subCategory, limit: 4 })
                .then((s) => setSimilar(s.data.filter((j) => String(j.id) !== String(id)).slice(0, 3))).catch(() => {});
        }).catch(() => setState('missing'));
    }, [id]);

    const apply = async () => {
        if (!isSignedIn) return openSignIn({ forceRedirectUrl: window.location.pathname });
        setApplying(true); setMessage('');
        try {
            await prepareJobApplication(id); // builds a tailored CV + cover letter draft for review
            navigate('/dashboard?tab=applications');
        } catch (err) {
            if (err.response?.status === 400) return navigate('/dashboard?tab=resume'); // finish profile first, then apply again
            setMessage(err.response?.data?.error || 'Something went wrong. Please try again.');
        } finally {
            setApplying(false);
        }
    };

    if (state === 'loading') return <div className="mx-auto max-w-5xl space-y-4 px-4 py-10"><div className="h-8 w-2/3 animate-pulse rounded bg-line" /><div className="h-64 animate-pulse rounded-2xl bg-line" /></div>;
    if (state === 'missing') return <p className="mx-auto mt-10 max-w-md rounded-2xl border border-line bg-card p-8 text-center">{t.gone} <Link to="/jobs" className="font-medium text-brand-600 underline">{t.seeOthers}</Link></p>;

    const visa = { VISA_PROVIDED: t.visaYes, TRANSFERABLE_VISA: t.visaTransfer, UAE_RESIDENTS_ONLY: t.visaResident }[job.visaInfo] || t.visaUnknown;
    const exp = job.experienceMin == null ? t.notShared : job.experienceMax && job.experienceMax !== job.experienceMin ? `${job.experienceMin}-${job.experienceMax} ${t.years}` : `${job.experienceMin}+ ${t.years}`;
    const applyLabel = applying ? t.preparing : isSignedIn ? t.apply : t.applyIn;
    const applyBtn = 'flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700 disabled:opacity-60';

    return (
        <main className="mx-auto max-w-5xl px-4 pb-28 pt-6 lg:pb-10">
            <Link to="/jobs" className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm text-soft hover:text-brand-600"><ArrowLeft size={16} aria-hidden="true" /> {t.allJobs}</Link>
            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                <article className="rounded-2xl border border-line bg-card p-5 sm:p-8">
                    <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{job.title}</h1>
                    <p className="mt-2 flex items-center gap-2 text-soft"><Building2 size={16} aria-hidden="true" /> {job.company}</p>
                    <div className="mt-4"><JobBadges job={job} max={5} /></div>

                    <h2 className="sr-only">{t.facts}</h2>
                    <dl className="mt-6 grid gap-3 sm:grid-cols-2">
                        <Fact icon={MapPin} label={t.factLocation} value={job.location} />
                        <Fact icon={Wallet} label={t.factSalary} value={job.salaryRange || t.notShared} />
                        <Fact icon={Briefcase} label={t.factExp} value={exp} />
                        <Fact icon={FileText} label={t.factType} value={job.employmentType || t.notShared} />
                        <Fact icon={BadgeCheck} label={t.factVisa} value={visa} />
                        <Fact icon={Clock} label={t.factPosted} value={ago(job.postedAtDate || job.createdAt)} />
                    </dl>

                    <h2 className="mt-8 text-lg font-semibold">{t.description}</h2>
                    <p className="mt-2 max-w-[70ch] whitespace-pre-line leading-relaxed text-soft">{job.description || t.noDesc}</p>
                </article>

                <aside className="h-fit space-y-4 rounded-2xl border border-line bg-card p-6 lg:sticky lg:top-24">
                    <button onClick={apply} disabled={applying} className={`${applyBtn} hidden lg:flex`}><FileText size={18} aria-hidden="true" /> {applyLabel}</button>
                    {message && <p role="alert" className="text-sm text-red-700">{message}</p>}
                    <p className="text-xs text-soft">{t.applyNote}</p>
                    {/^https?:\/\//i.test(job.jobLink) && ( // scraped data: never render javascript: or other schemes
                        <a href={job.jobLink} target="_blank" rel="noopener noreferrer nofollow" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-line text-sm font-medium hover:border-brand-500">
                            <ExternalLink size={16} aria-hidden="true" /> {t.original}
                        </a>
                    )}
                    <p className="flex items-start gap-2 text-xs text-soft"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" /> {t.safety}</p>
                </aside>
            </div>

            {similar.length > 0 && (
                <section className="mt-10">
                    <h2 className="mb-4 text-lg font-semibold">{t.similar}</h2>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{similar.map((j) => <JobCard key={j.id} job={j} />)}</div>
                </section>
            )}

            <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card/95 p-3 backdrop-blur lg:hidden">
                <button onClick={apply} disabled={applying} className={applyBtn}><FileText size={18} aria-hidden="true" /> {applyLabel}</button>
            </div>
        </main>
    );
}

export default function PublicJobDetail() {
    return <PortalShell><Detail /></PortalShell>;
}
