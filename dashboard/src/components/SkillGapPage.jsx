import React, { useState, useEffect } from 'react';
import { fetchSkillGap } from '../services/api';
import { RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function SkillGapPage({ showToast }) {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [includeExperienced, setIncludeExperienced] = useState(false);

    const loadReport = async () => {
        setLoading(true);
        try {
            const res = await fetchSkillGap(includeExperienced);
            setReport(res.data || null);
        } catch {
            showToast?.('❌ Failed to load Skill Gap report');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReport();
    }, [includeExperienced]);

    const topSkills = report?.topSkills || [];
    const maxJobs = topSkills.length > 0 ? Math.max(...topSkills.map((s) => s.jobCount), 1) : 1;

    return (
        <div className="space-y-6 text-slate-900 dark:text-gray-100">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-black">📊 UAE Fresher Skill Gap</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Top 15 demanded skills computed from your stored analyzed UAE jobs vs your real profile & resumes.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <label className="text-xs flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={includeExperienced}
                            onChange={(e) => setIncludeExperienced(e.target.checked)}
                        />
                        Include Experienced Jobs
                    </label>
                    <button onClick={loadReport} className="btn btn-ghost flex items-center gap-2">
                        <RefreshCw size={14} /> Refresh
                    </button>
                </div>
            </div>

            {report && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-glass)]">
                        <div className="text-xs uppercase font-bold text-gray-400">Target Jobs</div>
                        <div className="text-2xl font-black mt-1">{report.totalTargetJobs}</div>
                    </div>
                    <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-glass)]">
                        <div className="text-xs uppercase font-bold text-gray-400">Analyzed Jobs</div>
                        <div className="text-2xl font-black mt-1">{report.analyzedJobsCount}</div>
                    </div>
                    <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-glass)]">
                        <div className="text-xs uppercase font-bold text-emerald-400">Skills You Have</div>
                        <div className="text-2xl font-black mt-1 text-emerald-400">{report.haveCount}</div>
                    </div>
                    <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-glass)]">
                        <div className="text-xs uppercase font-bold text-amber-400">Skills To Build</div>
                        <div className="text-2xl font-black mt-1 text-amber-400">{report.missingCount}</div>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="p-12 text-center text-gray-400">Computing skill gap from analyzed jobs...</div>
            ) : topSkills.length === 0 ? (
                <div className="p-12 text-center text-gray-400 rounded-2xl border border-[var(--border-glass)]">
                    No analyzed job skills yet. Run <strong>Analyze Fit</strong> on scraped jobs (or run the pipeline) to populate the Skill Gap report.
                </div>
            ) : (
                <div className="space-y-3">
                    {topSkills.map((item, idx) => (
                        <div key={item.skill} className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-glass)] space-y-2">
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-mono text-gray-400">#{idx + 1}</span>
                                    <span className="font-bold text-sm">{item.skill}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-xs text-gray-400">{item.jobCount} job(s)</span>
                                    {item.hasSkill ? (
                                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 flex items-center gap-1">
                                            <CheckCircle2 size={12} /> In Profile
                                        </span>
                                    ) : (
                                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/15 text-amber-400 flex items-center gap-1">
                                            <AlertTriangle size={12} /> Missing
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="w-full h-2 rounded-full bg-gray-200 dark:bg-white/10 overflow-hidden">
                                <div
                                    className={`h-full rounded-full ${item.hasSkill ? 'bg-emerald-500' : 'bg-amber-500'}`}
                                    style={{ width: `${Math.round((item.jobCount / maxJobs) * 100)}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
