import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Building2, Clock, FileText, ArrowRight } from 'lucide-react';
import PortalShell from './PortalShell';
import JobBadges, { timeAgo } from './JobBadges';
import { fetchPublicJobs, startLiveSearch, fetchLiveStatus } from '../../services/api';

// One tap = one search: the portal scrapes only this job type, nothing else.
const CHIPS = [
    { label: 'All jobs', keyword: '' },
    { label: '📦 Warehouse', keyword: 'Warehouse' },
    { label: '⌨️ Data Entry', keyword: 'Data Entry' },
    { label: '🛒 E-commerce', keyword: 'E-commerce' },
    { label: '🖥️ IT Support', keyword: 'IT Support' },
    { label: '💻 Web Developer', keyword: 'Web Developer' },
    { label: '💼 Sales', keyword: 'Sales' },
];
const EMIRATES = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'];

export default function PublicJobs() {
    const [form, setForm] = useState({ keyword: '', emirate: '' });
    const [query, setQuery] = useState({ keyword: '', emirate: '', page: 1, tick: 0 });
    const [jobs, setJobs] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [live, setLive] = useState(''); // '' | queued | running | fresh | failed | busy
    const [notice, setNotice] = useState('');

    useEffect(() => {
        let cancelled = false;
        setLoading(true); setError(false);
        const { tick, ...params } = query; // tick only forces a refresh while the scrape runs
        fetchPublicJobs({ ...params, limit: 12 })
            .then((res) => {
                if (cancelled) return;
                // page 1 replaces the list, later pages append ("Load more")
                setJobs((prev) => (query.page === 1 ? res.data : [...prev, ...res.data]));
                setTotal(res.pagination.total);
            })
            .catch(() => !cancelled && setError(true))
            .finally(() => !cancelled && setLoading(false));
        return () => { cancelled = true; };
    }, [query]);

    // Show saved jobs right away, and ask the server to fetch fresh ones for this search only.
    const go = (keyword, emirate) => {
        setForm({ keyword, emirate }); setNotice(''); setLive('');
        setQuery((q) => ({ keyword, emirate, page: 1, tick: q.tick + 1 }));
        if (!keyword) return;
        startLiveSearch({ keyword, emirate })
            .then((r) => setLive(r.status))
            .catch((err) => setNotice(err.response?.data?.error || 'Live search is not available right now. Showing saved jobs.'));
    };
    const search = (e) => { e.preventDefault(); go(form.keyword.trim(), form.emirate); };

    // While the scrape runs, check its status and refresh the list so new jobs appear by themselves.
    useEffect(() => {
        if (live !== 'queued' && live !== 'running') return undefined;
        const timer = setInterval(() => {
            fetchLiveStatus(query).then((r) => {
                setLive(r.status === 'none' ? 'failed' : r.status);
                setQuery((q) => ({ ...q, page: 1, tick: q.tick + 1 }));
            }).catch(() => setLive('failed'));
        }, 6000);
        return () => clearInterval(timer);
    }, [live, query.keyword, query.emirate]);

    return (
        <PortalShell>
            <section className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 px-4 pb-20 pt-14 text-white">
                <div className="mx-auto max-w-4xl text-center">
                    <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">Find your next job in the UAE &amp; Gulf</h1>
                    <p className="mt-3 text-indigo-100">Fresh jobs from top Gulf job sites in one place. Search, build an ATS-friendly resume and apply in minutes.</p>
                    <form onSubmit={search} className="mx-auto mt-8 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-xl sm:flex-row">
                        <label className="flex flex-1 items-center gap-2 px-3 text-slate-700">
                            <Search size={18} className="text-slate-400" />
                            <input value={form.keyword} onChange={(e) => setForm({ ...form, keyword: e.target.value })}
                                placeholder="Job title or company, e.g. Warehouse, Data Entry"
                                className="w-full bg-transparent py-3 outline-none placeholder:text-slate-400" />
                        </label>
                        <label className="flex items-center gap-2 border-t px-3 text-slate-700 sm:border-l sm:border-t-0">
                            <MapPin size={18} className="text-slate-400" />
                            <select value={form.emirate} onChange={(e) => setForm({ ...form, emirate: e.target.value })} className="bg-transparent py-3 outline-none">
                                <option value="">All UAE</option>
                                {EMIRATES.map((e) => <option key={e}>{e}</option>)}
                            </select>
                        </label>
                        <button className="rounded-xl bg-indigo-600 px-8 py-3 font-semibold text-white hover:bg-indigo-700">Search</button>
                    </form>
                </div>
            </section>

            <main className="mx-auto -mt-8 max-w-6xl px-4">
                <div className="flex gap-2 overflow-x-auto pb-2">
                    {CHIPS.map((c) => (
                        <button key={c.label} onClick={() => go(c.keyword, form.emirate)}
                            className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium shadow-sm transition ${query.keyword === c.keyword
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 dark:border-white/10 dark:bg-white/5 dark:text-slate-200'}`}>
                            {c.label}
                        </button>
                    ))}
                </div>

                <p className="mt-6 text-sm text-slate-500">{loading && jobs.length === 0 ? 'Loading jobs…' : `${total} jobs found`}</p>

                {(live === 'queued' || live === 'running') && (
                    <p className="mt-4 flex items-center gap-3 rounded-xl bg-indigo-50 p-4 text-sm text-indigo-800 dark:bg-indigo-500/10 dark:text-indigo-200">
                        <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
                        Looking for the latest &ldquo;{query.keyword}&rdquo; jobs on Gulf job sites. New jobs will show up here by themselves (about 1-3 minutes).
                    </p>
                )}
                {live === 'fresh' && <p className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">Latest &ldquo;{query.keyword}&rdquo; jobs are loaded.</p>}
                {(live === 'failed' || live === 'busy') && <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">We could not fetch new jobs right now, so you see saved jobs. Please try again in a few minutes.</p>}
                {notice && <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">{notice}</p>}

                {error && <p className="mt-6 rounded-xl bg-red-50 p-4 text-red-700">Could not load jobs. Please try again in a minute.</p>}
                {!loading && !error && jobs.length === 0 && live !== 'queued' && live !== 'running' && (
                    <p className="mt-6 rounded-xl bg-white p-8 text-center text-slate-500 dark:bg-white/5">No jobs match this search yet. Try a shorter keyword or another emirate.</p>
                )}

                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {jobs.map((job) => (
                        <Link key={job.id} to={`/jobs/${job.id}`}
                            className="group flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-white/10 dark:bg-white/5">
                            <h2 className="line-clamp-2 text-lg font-semibold group-hover:text-indigo-600">{job.title}</h2>
                            <div className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
                                <p className="flex items-center gap-2"><Building2 size={15} /> {job.company}</p>
                                <p className="flex items-center gap-2"><MapPin size={15} /> {job.location}</p>
                                <p className="flex items-center gap-2"><Clock size={15} /> {timeAgo(job.createdAt)}</p>
                            </div>
                            <JobBadges job={job} />
                        </Link>
                    ))}
                </div>

                {jobs.length < total && (
                    <div className="mt-8 text-center">
                        <button disabled={loading} onClick={() => setQuery((q) => ({ ...q, page: q.page + 1 }))}
                            className="rounded-xl border border-slate-300 bg-white px-6 py-3 font-medium hover:border-indigo-400 disabled:opacity-60 dark:border-white/20 dark:bg-white/5">
                            {loading ? 'Loading…' : 'Load more jobs'}
                        </button>
                    </div>
                )}

                <section className="mt-16 flex flex-col items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-indigo-50 to-violet-50 p-8 dark:from-indigo-500/10 dark:to-violet-500/10 sm:flex-row">
                    <div>
                        <h3 className="flex items-center gap-2 text-xl font-bold"><FileText size={22} className="text-indigo-600" /> No resume yet?</h3>
                        <p className="mt-1 text-slate-600 dark:text-slate-300">Fill one simple form and get an ATS-friendly resume that employers&apos; software can read.</p>
                    </div>
                    <Link to="/dashboard?tab=builder" className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700">
                        Build my resume <ArrowRight size={18} />
                    </Link>
                </section>
            </main>
        </PortalShell>
    );
}
