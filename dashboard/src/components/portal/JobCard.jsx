import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Clock, MapPin } from 'lucide-react';
import JobBadges, { useTimeAgo } from './JobBadges';

export function JobCardSkeleton() {
    return (
        <div aria-hidden="true" className="space-y-3 rounded-2xl border border-line bg-card p-5">
            <div className="h-5 w-3/4 animate-pulse rounded bg-line" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-line" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-line" />
            <div className="flex gap-2 pt-2"><div className="h-6 w-20 animate-pulse rounded-full bg-line" /><div className="h-6 w-24 animate-pulse rounded-full bg-line" /></div>
        </div>
    );
}

/** One job in a list. The whole card is the link. */
export default function JobCard({ job }) {
    const ago = useTimeAgo();
    return (
        <Link to={`/jobs/${job.id}`}
            className="group flex flex-col gap-3 rounded-2xl border border-line bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-md focus-visible:outline-2 focus-visible:outline-brand-500">
            <h3 className="line-clamp-2 text-lg font-semibold leading-snug group-hover:text-brand-600">{job.title}</h3>
            <ul className="space-y-1 text-sm text-soft">
                <li className="flex items-center gap-2"><Building2 size={15} aria-hidden="true" /> {job.company}</li>
                <li className="flex items-center gap-2"><MapPin size={15} aria-hidden="true" /> {job.location}</li>
                <li className="flex items-center gap-2"><Clock size={15} aria-hidden="true" /> {ago(job.postedAtDate || job.createdAt)}</li>
            </ul>
            <JobBadges job={job} />
        </Link>
    );
}
