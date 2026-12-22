import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, MapPin, Sparkles, ArrowRight, Building2, Calendar, DollarSign, Loader2 } from 'lucide-react';
import { fetchJobs } from '../../services/api';

const QUICK_CHIPS = [
  { id: 'Warehouse', label: 'Warehouse', icon: '📦' },
  { id: 'Data Entry', label: 'Data Entry', icon: '💻' },
  { id: 'E-commerce', label: 'E-commerce', icon: '🛒' },
  { id: 'Driver', label: 'Driver', icon: '🚚' },
  { id: 'Sales', label: 'Sales', icon: '📈' },
  { id: 'IT Support', label: 'IT Support', icon: '⚙️' },
];

const EMIRATES = ['All UAE', 'Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'];

export default function PublicJobs({ lang }) {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialEmirate = searchParams.get('emirate') || 'All UAE';

  const [keyword, setKeyword] = useState(initialQuery);
  const [emirate, setEmirate] = useState(initialEmirate);
  const [freshersOnly, setFreshersOnly] = useState(false);
  const [visaProvided, setVisaProvided] = useState(false);
  const [walkIn, setWalkIn] = useState(false);

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrapingActive, setScrapingActive] = useState(true);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const loadJobsData = async () => {
    setLoading(true);
    try {
      const filters = {
        page,
        limit: 12,
        keyword: keyword.trim() || undefined,
        location: emirate !== 'All UAE' ? emirate : undefined,
      };
      const res = await fetchJobs(filters);
      if (res && res.jobs) {
        let results = res.jobs;
        if (freshersOnly) {
          results = results.filter(j => /fresher|entry|trainee|0-1|junior/i.test(j.title + ' ' + (j.description || '')));
        }
        if (visaProvided) {
          results = results.filter(j => /visa|employment visa|sponsored/i.test(JSON.stringify(j)));
        }
        if (walkIn) {
          results = results.filter(j => /walk-in|interview|direct interview/i.test(j.title + ' ' + (j.description || '')));
        }
        setJobs(results);
        setTotalCount(res.total || results.length);
      }
    } catch (err) {
      console.error('Failed to fetch public jobs:', err);
  const t = {
    en: {
      headline: 'Find Your Next Job in the UAE in Minutes',
      subheadline: 'Trusted by thousands of job seekers across Dubai, Abu Dhabi & Sharjah. Warehouse, Driver, Sales, Admin, IT & More.',
      searchPlaceholder: 'Job title, skill or keyword (e.g. Warehouse, Driver)',
      searchBtn: 'Search Jobs',
      popular: 'Popular right now:',
      freshers: 'Freshers welcome',
      visa: 'Visa provided',
      walkin: 'Walk-in',
      resultsTitle: 'Live UAE Job Openings',
      noJobsFound: 'No matching jobs found right now.',
      noJobsHint: 'Try clearing your filters or search for another role like "Sales" or "Driver".',
      resumeBannerTitle: 'No resume? Build an ATS-friendly one in 3 minutes',
      resumeBannerDesc: 'Our free AI builder generates standard single-column resumes designed to pass UAE company ATS screens instantly.',
      buildNow: 'Build Resume Now',
      scrapingBanner: 'Live AI Scraper is actively checking LinkedIn, Indeed & Gulf portals for new jobs...',
      trust1: 'Jobs from top Gulf sites',
      trust2: '100% Free to use',
      trust3: 'Never pay to get a job'
    },
    hi: {
      headline: 'मिनटों में UAE में अपनी मनपसंद नौकरी पाएं',
      subheadline: 'दुबई, अबू धाबी और शारजा के हजारों नौकरी चाहने वालों द्वारा विश्वसनीय। वेयरहाउस, ड्राइवर, सेल्स, एडमिन, आईटी।',
      searchPlaceholder: 'नौकरी का शीर्षक या कीवर्ड (जैसे - Warehouse, Driver)',
      searchBtn: 'नौकरी खोजें',
      popular: 'लोकप्रिय खोज:',
      freshers: 'फ्रेशर्स स्वागत',
      visa: 'वीज़ा उपलब्ध',
      walkin: 'वॉक-इन',
      resultsTitle: 'लाइव UAE नौकरी के अवसर',
      noJobsFound: 'कोई मिलती-जुलती नौकरी नहीं मिली।',
      noJobsHint: 'कृपया फ़िल्टर रीसेट करें या "Sales" या "Driver" खोजें।',
      resumeBannerTitle: 'बायोडाटा (Resume) नहीं है? 3 मिनट में ATS-friendly बनाएं',
      resumeBannerDesc: 'हमारा मुफ्त AI टूल UAE कंपनियों के लिए एकदम सही बायोडाटा तैयार करता है।',
      buildNow: 'बायोडाटा बनाएं',
      scrapingBanner: 'लाइव AI स्क्रेपर नई नौकरियों के लिए लिंक्डइन और गल्फ पोर्टल्स की जाँच कर रहा है...',
      trust1: 'शीर्ष गल्फ साइटों से नौकरियां',
      trust2: '100% उपयोग करने के लिए मुफ्त',
      trust3: 'नौकरी के लिए कभी पैसे न दें'
    }
  }[lang];

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobsData();
  return (
    <div className="space-y-12 pb-16">
      <section className="bg-gradient-to-b from-indigo-900 to-slate-950 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h1 className="text-3xl sm:text-5xl font-extrabold">{t.headline}</h1>
          <p className="text-base text-slate-300 max-w-2xl mx-auto">{t.subheadline}</p>
          <form onSubmit={handleSearchSubmit} className="bg-white dark:bg-[#16163a] p-2 rounded-2xl shadow-2xl border border-white/20 max-w-3xl mx-auto flex flex-col md:flex-row gap-2">
            <div className="flex-1 flex items-center gap-3 px-3 py-2 bg-slate-50 dark:bg-black/30 rounded-xl">
              <Search size={20} className="text-slate-400" />
              <input type="text" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder={t.searchPlaceholder} className="w-full bg-transparent text-slate-900 dark:text-white outline-none text-sm" />
            </div>
            <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 dark:bg-black/30 rounded-xl md:w-56">
              <MapPin size={20} className="text-slate-400" />
              <select value={emirate} onChange={(e) => setEmirate(e.target.value)} aria-label="Location" className="w-full bg-transparent text-slate-900 dark:text-white text-sm outline-none cursor-pointer">
                {EMIRATES.map(e => <option key={e} value={e} className="bg-slate-900 text-white">{e}</option>)}
              </select>
            </div>
            <button type="submit" className="px-8 py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2">
              {t.searchBtn} <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-[#12122b] p-4 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase text-slate-400">Filters:</span>
            <button onClick={() => setFreshersOnly(!freshersOnly)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${freshersOnly ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-100 dark:bg-white/5 text-slate-600 border-slate-200'}`}>🌱 {t.freshers}</button>
            <button onClick={() => setVisaProvided(!visaProvided)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${visaProvided ? 'bg-sky-600 text-white border-sky-600' : 'bg-slate-100 dark:bg-white/5 text-slate-600 border-slate-200'}`}>✈️ {t.visa}</button>
            <button onClick={() => setWalkIn(!walkIn)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${walkIn ? 'bg-amber-600 text-white border-amber-600' : 'bg-slate-100 dark:bg-white/5 text-slate-600 border-slate-200'}`}>🚶 {t.walkin}</button>
          </div>
          <div className="text-xs text-slate-500 font-medium">Showing <span className="font-bold text-indigo-600">{totalCount}</span> verified jobs</div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6"><span>{t.resultsTitle}</span></h2>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(n => <div key={n} className="p-6 rounded-2xl bg-white dark:bg-[#12122b] border border-slate-200 h-48 animate-pulse"></div>)}
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-[#12122b] rounded-3xl border border-slate-200 p-8 space-y-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t.noJobsFound}</h3>
              <p className="text-sm text-slate-500">{t.noJobsHint}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs.map(job => (
                <Link key={job.id} to={`/jobs/${job.id}`} className="group p-6 rounded-2xl bg-white dark:bg-[#12122b] border border-slate-200 hover:border-indigo-500/50 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors text-base line-clamp-2">{job.title}</h3>
                      <span className="shrink-0 px-2 py-1 rounded-lg bg-indigo-500/10 text-indigo-600 text-[10px] font-bold uppercase">{job.platform || 'Verified'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300"><Building2 size={14} className="text-slate-400" /><span>{job.company || 'Confidential'}</span></div>
                  </div>
                  <div className="pt-4 mt-4 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-xs">
                    <span className="text-slate-400"><Calendar size={13} /> {job.postedAtDate || 'Recent'}</span>
                    <span className="font-bold text-indigo-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">View & Apply <ArrowRight size={14} /></span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
)}

    const timer = setTimeout(() => setScrapingActive(false), 4000);
    return () => clearTimeout(timer);
  } [keyword, emirate, freshersOnly, visaProvided, walkIn, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadJobsData();
  };

  const handleChipClick = (chipId) => {
    setKeyword(chipId);
    setPage(1);
  };
