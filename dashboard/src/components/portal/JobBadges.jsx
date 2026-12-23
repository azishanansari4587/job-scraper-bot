import React from 'react';
import { usePortal } from './PortalContext';

export const ROLE_LABELS = {
    WAREHOUSE: 'Warehouse', DATA_ENTRY: 'Data Entry', ECOM_OPS: 'E-commerce',
    IT_SUPPORT: 'IT Support', WEB: 'Web / Software', NON_IT: 'Sales & Admin',
};

/** "Today", "Yesterday", "3 days ago" in the visitor's language. Uses the date the employer posted when known. */
export function useTimeAgo() {
    const { t } = usePortal();
    return (date) => {
        const days = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 86400000));
        return days === 0 ? t.today : days === 1 ? t.yesterday : t.daysAgo(days);
    };
}

const Pill = ({ tone, children }) => (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${tone}`}>{children}</span>
);

/** Small colored tags. `max` keeps cards calm: the most useful tags first. */
export default function JobBadges({ job, max = 3 }) {
    const { t } = usePortal();
    const tags = [
        job.fitLevel === 'FRESHER_FRIENDLY' && ['bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300', t.fresher],
        job.visaInfo === 'VISA_PROVIDED' && ['bg-sky-50 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300', t.visa],
        job.walkIn && ['bg-amber-50 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300', t.walkIn],
        job.salaryRange && ['bg-slate-100 text-slate-800 dark:bg-white/10 dark:text-slate-200', job.salaryRange],
        ROLE_LABELS[job.subCategory] && ['bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100', ROLE_LABELS[job.subCategory]],
    ].filter(Boolean).slice(0, max);
    return <div className="flex flex-wrap gap-2">{tags.map(([tone, label]) => <Pill key={label} tone={tone}>{label}</Pill>)}</div>;
}
