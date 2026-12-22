import React from 'react';

export const ROLE_LABELS = {
    WAREHOUSE: 'Warehouse', DATA_ENTRY: 'Data Entry', ECOM_OPS: 'E-commerce',
    IT_SUPPORT: 'IT Support', WEB: 'Web / Software', NON_IT: 'Sales & Admin',
};

export function timeAgo(date) {
    const days = Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
    return days <= 0 ? 'Today' : days === 1 ? 'Yesterday' : `${days} days ago`;
}

const Pill = ({ tone, children }) => (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${tone}`}>{children}</span>
);

/** Small colored tags shared by the job card and the detail page. */
export default function JobBadges({ job }) {
    return (
        <div className="flex flex-wrap gap-2">
            {ROLE_LABELS[job.subCategory] && <Pill tone="bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">{ROLE_LABELS[job.subCategory]}</Pill>}
            {job.fitLevel === 'FRESHER_FRIENDLY' && <Pill tone="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">Freshers welcome</Pill>}
            {job.visaInfo === 'VISA_PROVIDED' && <Pill tone="bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">Visa provided</Pill>}
            {job.walkIn && <Pill tone="bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">Walk-in</Pill>}
            {job.salaryRange && <Pill tone="bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200">{job.salaryRange}</Pill>}
        </div>
    );
}
