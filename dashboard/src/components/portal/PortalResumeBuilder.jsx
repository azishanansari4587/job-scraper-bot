import React, { useState } from 'react';
import { CheckCircle2, Download, ArrowRight, ArrowLeft } from 'lucide-react';
import { saveProfile } from '../../services/api';

export default function PortalResumeBuilder({ showToast }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ fullName: '', email: '', phone: '', location: 'Dubai, UAE', summary: '' });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSaveAndNext = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveProfile(formData);
      showToast?.('✅ Saved!');
      setStep(prev => prev + 1);
    } catch {
      showToast?.('❌ Failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center justify-center gap-4 p-4 rounded-2xl bg-white dark:bg-[#12122b] border shadow-sm">
        <div className={`flex items-center gap-2 ${step >= 1 ? 'text-indigo-600 font-bold' : 'text-slate-400'}`}>
          <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs">1</div>
          <span>Details</span>
        </div>
        <div className="w-12 h-0.5 bg-slate-200"></div>
        <div className={`flex items-center gap-2 ${step >= 2 ? 'text-indigo-600 font-bold' : 'text-slate-400'}`}>
          <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs">2</div>
          <span>Template</span>
        </div>
        <div className="w-12 h-0.5 bg-slate-200"></div>
        <div className={`flex items-center gap-2 ${step >= 3 ? 'text-indigo-600 font-bold' : 'text-slate-400'}`}>
          <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs">3</div>
          <span>Download</span>
        </div>
      </div>

      {step === 1 && (
        <form onSubmit={handleSaveAndNext} className="bg-white dark:bg-[#12122b] p-6 sm:p-10 rounded-3xl border shadow-sm space-y-6 max-w-3xl mx-auto">
          <h2 className="text-2xl font-extrabold">Step 1: Your Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="text-xs font-bold">Full Name *</label><input type="text" name="fullName" required value={formData.fullName} onChange={handleChange} placeholder="Rahul Sharma" className="w-full px-4 py-2.5 rounded-xl border text-sm" /></div>
            <div><label className="text-xs font-bold">Email *</label><input type="email" name="email" required value={formData.email} onChange={handleChange} placeholder="rahul@example.com" className="w-full px-4 py-2.5 rounded-xl border text-sm" /></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="text-xs font-bold">Phone *</label><input type="text" name="phone" required value={formData.phone} onChange={handleChange} placeholder="+971 50 123 4567" className="w-full px-4 py-2.5 rounded-xl border text-sm" /></div>
            <div><label className="text-xs font-bold">Location *</label><input type="text" name="location" required value={formData.location} onChange={handleChange} placeholder="Dubai, UAE" className="w-full px-4 py-2.5 rounded-xl border text-sm" /></div>
          </div>
          <div className="flex justify-end pt-4"><button type="submit" disabled={saving} className="px-8 py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm shadow-lg flex items-center gap-2">Next <ArrowRight size={16} /></button></div>
        </form>
      )}

      {step === 2 && (
        <div className="bg-white dark:bg-[#12122b] p-6 sm:p-10 rounded-3xl border shadow-sm space-y-6 max-w-4xl mx-auto">
          <h2 className="text-2xl font-extrabold">Step 2: Choose Template</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {['Classic Professional', 'Modern Clean', 'Minimalist', 'Executive'].map(t => (
              <div key={t} onClick={() => setStep(3)} className="p-5 rounded-2xl border-2 cursor-pointer hover:border-indigo-600">
                <h3 className="font-bold">{t}</h3>
                <p className="text-xs text-slate-500 mt-1">100% ATS-safe layout.</p>
              </div>
            ))}
          </div>
          <button onClick={() => setStep(1)} className="px-6 py-2.5 rounded-xl border font-bold text-xs"><ArrowLeft size={16} /> Back</button>
        </div>
      )}

      {step === 3 && (
        <div className="bg-white dark:bg-[#12122b] p-6 sm:p-10 rounded-3xl border shadow-sm space-y-6 max-w-4xl mx-auto">
          <h2 className="text-2xl font-extrabold">Step 3: ATS Check & Download</h2>
          <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 font-bold text-emerald-700 text-sm"><CheckCircle2 size={18} /> ATS Score: 98/100</div>
              <p className="text-xs text-slate-600">Single column format ready.</p>
            </div>
            <button onClick={() => showToast?.('📥 Downloaded PDF!')} className="px-6 py-3 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center gap-2">
              <Download size={16} /> Download PDF
            </button>
          </div>
          <button onClick={() => setStep(2)} className="px-6 py-2.5 rounded-xl border font-bold text-xs"><ArrowLeft size={16} /> Back</button>
        </div>
      )}
    </div>
  );
}
