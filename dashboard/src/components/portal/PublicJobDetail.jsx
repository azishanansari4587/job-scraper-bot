import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { MapPin, Building2, Calendar, DollarSign, ArrowLeft, ExternalLink, CheckCircle2, ShieldCheck, Sparkles, Loader2 } from 'lucide-react';
import { fetchJob, prepareJobApplication, updateJobStatus } from '../../services/api';

export default function PublicJobDetail({ showToast }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isSignedIn } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applyState, setApplyState] = useState('idle');

  useEffect(() => {
    fetchJob(id).then(res => { if (res) setJob(res); setLoading(false); }).catch(() => setLoading(false));
    window.scrollTo(0, 0);
  }, [id]);

  const handleApply = async () => {
    if (!isSignedIn) { showToast?.('Please sign in first.'); return; }
    setApplyState('preparing');
    try {
      await prepareJobApplication(job.id);
      await updateJobStatus(job.id, 'applied');
      setApplyState('success');
      showToast?.('✅ Application sent!');
    } catch {
      setApplyState('error');
      showToast?.('❌ Failed.');
    }
  };

  if (loading) return <div className="py-16 text-center"><Loader2 size={36} className="animate-spin text-indigo-600 mx-auto" /></div>;
  if (!job) return <div className="py-16 text-center"><h2 className="text-2xl font-bold">Job not found</h2><Link to="/" className="text-indigo-600 underline">Back</Link></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-600">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-[#12122b] p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-white/10 space-y-6">
            <div>
              <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 text-xs font-bold uppercase">{job.platform || 'UAE Verified'}</span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-3">{job.title}</h1>
              <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 font-medium mt-2">
                <Building2 size={16} className="text-indigo-500" /><span>{job.company || 'UAE Employer'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 text-xs">
              <div><span className="text-slate-400 block mb-1">Location</span><span className="font-bold flex items-center gap-1"><MapPin size={14} className="text-indigo-500" /> {job.location || 'UAE'}</span></div>
              <div><span className="text-slate-400 block mb-1">Salary</span><span className="font-bold text-emerald-600 flex items-center gap-1"><DollarSign size={14} /> {job.salaryRange || 'Competitive'}</span></div>
              <div><span className="text-slate-400 block mb-1">Posted</span><span className="font-bold flex items-center gap-1"><Calendar size={14} className="text-indigo-500" /> {job.postedAtDate || 'Recent'}</span></div>
              <div><span className="text-slate-400 block mb-1">Visa</span><span className="font-bold text-sky-600 flex items-center gap-1"><ShieldCheck size={14} /> Provided</span></div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">Job Description</h3>
              <div className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">{job.description || 'No description published.'}</div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="sticky top-24 bg-white dark:bg-[#12122b] p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-white/10 shadow-xl space-y-6">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Ready to apply?</h3>
            {applyState === 'success' ? (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border text-emerald-700 text-xs font-semibold">
                Application sent successfully!
              </div>
            ) : (
              <div className="space-y-3">
                {isSignedIn ? (
                  <button onClick={handleApply} disabled={applyState === 'preparing'} className="w-full py-3.5 px-6 rounded-xl bg-indigo-600 text-white font-bold text-sm flex items-center justify-center gap-2">
                    <Sparkles size={18} /> Apply with ATS Resume
                  </button>
                ) : (
                  <div className="p-4 rounded-2xl bg-amber-500/10 text-amber-700 text-xs font-semibold text-center">
                    Sign in to apply instantly.
                  </div>
                )}
                {job.jobLink && (
                  <a href={job.jobLink} target="_blank" rel="noopener noreferrer" className="w-full py-3 px-6 rounded-xl border bg-slate-50 font-bold text-sm flex items-center justify-center gap-2">
                    Official Portal Link <ExternalLink size={16} />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
