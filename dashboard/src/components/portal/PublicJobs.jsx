import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, FileText, MapPin, Search, ShieldCheck, Sparkles, Wallet } from 'lucide-react';
import PortalShell from './PortalShell';
import { usePortal } from './PortalContext';
import JobCard, { JobCardSkeleton } from './JobCard';
import { fetchPublicJobs, startLiveSearch, fetchLiveStatus } from '../../services/api';

// One tap = one search: the portal scrapes only this job type, nothing else.
const CHIPS = ['Warehouse', 'Data Entry', 'E-commerce', 'Driver', 'Sales', 'IT Support'];
const CHIP_ICONS = { Warehouse: '📦', 'Data Entry': '⌨️', 'E-commerce': '🛒', Driver: '🚚', Sales: '💼', 'IT Support': '🖥️' };
const EMIRATES = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'];
const POLL_MS = 6000;

function Home() {
    const { t } = usePortal();
    const [params] = useSearchParams();
    const [form, setForm] = useState({ keyword: params.get('q') || '', emirate: '' });
    const [filters, setFilters] = useState({ fresher: false, visa: false, walkIn: false });
    const [query, setQuery] = useState({ keyword: params.get('q') || '', emirate: '', page: 1, tick: 0 });
    const [jobs, setJobs] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [live, setLive] = useState(''); // '' | queued | running | fresh | failed | busy
    const [notice, setNotice] = useState('');
    const searchId = useRef(0); // ignores answers for a search the visitor has already replaced

    useEffect(() => {
        let cancelled = false;
        setLoading(true); setError(false);
        const { tick, ...rest } = query; // tick only forces a refresh while the scrape runs
        const flags = Object.fromEntries(Object.entries(filters).filter(([, on]) => on).map(([k]) => [k, '1']));
        fetchPublicJobs({ ...rest, ...flags, limit: 12 })
            .then((res) => {
                if (cancelled) return;
                setJobs((prev) => (query.page === 1 ? res.data : [...prev, ...res.data])); // page 1 replaces, later pages append
                setTotal(res.pagination.total);
            })
            .catch(() => !cancelled && setError(true))
            .finally(() => !cancelled && setLoading(false));
        return () => { cancelled = true; };
    }, [query, filters]);

    // Show saved jobs right away, and ask the server to fetch fresh ones for this search only.
    const go = (keyword, emirate) => {
        searchId.current += 1; setForm({ keyword, emirate }); setNotice(''); setLive('');
        setQuery((q) => ({ keyword, emirate, page: 1, tick: q.tick + 1 }));
        if (!keyword) return;
        const id = ++searchId.current;
        startLiveSearch({ keyword, emirate })
            .then((r) => id === searchId.current && setLive(r.status))
            .catch((err) => id === searchId.current && setNotice(err.response?.data?.error || t.busy));
    };
    useEffect(() => { if (query.keyword) go(query.keyword, ''); }, []); // opened from a link like /jobs?q=Warehouse
    const toggleFilter = (name) => { setFilters((f) => ({ ...f, [name]: !f[name] })); setQuery((q) => ({ ...q, page: 1 })); };
    const search = (e) => { e.preventDefault(); go(form.keyword.trim(), form.emirate); };

    // While the scrape runs, check its status and refresh the list so new jobs appear by themselves.
    useEffect(() => {
        if (live !== 'queued' && live !== 'running') return undefined;
        const timer = setInterval(() => {
            fetchLiveStatus(query).then((r) => {
                setLive(r.status === 'none' ? 'failed' : r.status);
                setQuery((q) => ({ ...q, page: 1, tick: q.tick + 1 }));
            }).catch(() => setLive('failed'));
        }, POLL_MS);
        return () => clearInterval(timer);
    }, [live, query.keyword, query.emirate]);

    const scraping = live === 'queued' || live === 'running';
    const pill = (on, tone) => `min-h-11 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-brand-500 ${on ? `${tone} text-white` : 'border-line bg-card text-ink hover:border-brand-500'}`;

    return (
        <>
            <section className="bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 px-4 pb-24 pt-12 text-white sm:pt-16">
                <div className="mx-auto max-w-3xl text-center">
                    <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{t.headline}</h1>
                    <p className="mx-auto mt-3 max-w-xl text-base text-indigo-100 sm:text-lg">{t.sub}</p>
                    <form onSubmit={search} role="search" className="mx-auto mt-8 flex flex-col gap-2 rounded-2xl bg-white p-2 text-slate-900 shadow-xl sm:flex-row">
                        <label className="flex flex-1 items-center gap-2 px-3">
                            <span className="sr-only">{t.searchPh}</span>
                            <Search size={20} className="shrink-0 text-slate-400" aria-hidden="true" />
                            <input value={form.keyword} onChange={(e) => setForm({ ...form, keyword: e.target.value })} placeholder={t.searchPh} maxLength={40}
                                className="min-h-12 w-full bg-transparent text-base outline-none placeholder:text-slate-500" />
                        </label>
                        <label className="flex items-center gap-2 border-t border-slate-200 px-3 sm:border-l sm:border-t-0">
                            <span className="sr-only">{t.location}</span>
                            <MapPin size={20} className="shrink-0 text-slate-400" aria-hidden="true" />
                            <select value={form.emirate} onChange={(e) => setForm({ ...form, emirate: e.target.value })} className="min-h-12 w-full bg-transparent text-base outline-none sm:w-44">
                                <option value="">{t.allUae}</option>
                                {EMIRATES.map((e) => <option key={e}>{e}</option>)}
                            </select>
                        </label>
                        <button className="min-h-12 rounded-xl bg-brand-600 px-8 text-base font-semibold text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500">{t.search}</button>
                    </form>
                    <p className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-indigo-100">
                        <span className="flex items-center gap-2"><Sparkles size={16} aria-hidden="true" /> {t.trust1}</span>
                        <span className="flex items-center gap-2"><Wallet size={16} aria-hidden="true" /> {t.trust2}</span>
                        <span className="flex items-center gap-2"><ShieldCheck size={16} aria-hidden="true" /> {t.trust3}</span>
                    </p>
                </div>
            </section>

            <main className="mx-auto -mt-10 max-w-6xl px-4">
                <section aria-label={t.popular} className="rounded-2xl border border-line bg-card p-4 shadow-sm">
                    <p className="mb-3 text-sm font-semibold text-soft">{t.popular}</p>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                        <button onClick={() => go('', form.emirate)} aria-pressed={!query.keyword} className={pill(!query.keyword, 'border-brand-600 bg-brand-600')}>{t.allJobs}</button>
                        {CHIPS.map((c) => (
                            <button key={c} onClick={() => go(c, form.emirate)} aria-pressed={query.keyword === c} className={`${pill(query.keyword === c, 'border-brand-600 bg-brand-600')} whitespace-nowrap`}>
                                <span aria-hidden="true">{CHIP_ICONS[c]}</span> {c}
                            </button>
                        ))}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
                        {[['fresher', '🌱', t.fresher, 'border-emerald-700 bg-emerald-700'], ['visa', '✈️', t.visa, 'border-sky-700 bg-sky-700'], ['walkIn', '🚶', t.walkIn, 'border-amber-700 bg-amber-700']].map(([name, icon, label, tone]) => (
                            <button key={name} onClick={() => toggleFilter(name)} aria-pressed={filters[name]} className={pill(filters[name], tone)}>{icon} {label}</button>
                        ))}
                    </div>
                </section>

                <div aria-live="polite" className="mt-4 space-y-3">
                    {scraping && (
                        <p className="flex items-center gap-3 rounded-xl bg-brand-50 p-4 text-sm text-brand-900 dark:bg-brand-500/10 dark:text-brand-100">
                            <span aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
                            {t.looking(query.keyword)}
                        </p>
                    )}
                    {live === 'fresh' && <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200">{t.loaded(query.keyword)}</p>}
                    {(live === 'failed' || live === 'busy' || notice) && <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{notice || t.busy}</p>}
                    {error && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{t.loadError}</p>}
                </div>

                <h2 className="mt-6 text-sm font-medium text-soft">{loading && jobs.length === 0 ? t.loading : t.found(total)}</h2>

                {loading && jobs.length === 0 ? (
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((n) => <JobCardSkeleton key={n} />)}</div>
                ) : jobs.length === 0 && !scraping && !error ? (
                    <div className="mt-4 rounded-2xl border border-line bg-card p-8 text-center">
                        <p className="text-lg font-semibold">{t.emptyTitle}</p>
                        <p className="mt-1 text-soft">{t.emptyHint}</p>
                        <div className="mt-4 flex flex-wrap justify-center gap-2">
                            {['Warehouse', 'Data Entry', 'Driver'].map((c) => <button key={c} onClick={() => go(c, '')} className={pill(false)}>{CHIP_ICONS[c]} {c}</button>)}
                        </div>
                    </div>
                ) : (
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{jobs.map((job) => <JobCard key={job.id} job={job} />)}</div>
                )}

                {jobs.length < total && (
                    <div className="mt-8 text-center">
                        <button disabled={loading} onClick={() => setQuery((q) => ({ ...q, page: q.page + 1 }))} className="min-h-12 rounded-xl border border-line bg-card px-8 font-medium hover:border-brand-500 disabled:opacity-60">
                            {loading ? t.loading : t.loadMore}
                        </button>
                    </div>
                )}

                <section className="mt-16 flex flex-col items-start justify-between gap-4 rounded-3xl bg-gradient-to-r from-brand-50 to-violet-50 p-8 dark:from-brand-500/10 dark:to-violet-500/10 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="flex items-center gap-2 text-xl font-bold"><FileText size={22} className="text-brand-600" aria-hidden="true" /> {t.resumeTitle}</h2>
                        <p className="mt-1 max-w-xl text-soft">{t.resumeText}</p>
                    </div>
                    <Link to="/dashboard?tab=builder" className="flex min-h-12 items-center gap-2 rounded-xl bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700">
                        {t.resumeBtn} <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                </section>
            </main>
        </>
    );
}

export default function PublicJobs() {
    return <PortalShell><Home /></PortalShell>;
}
