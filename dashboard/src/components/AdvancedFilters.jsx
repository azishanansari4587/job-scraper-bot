import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, Check, X, Filter } from 'lucide-react';
import { fetchSuggestions } from '../services/api';

const DATE_RANGES = [
    { value: '', label: 'Any Time' },
    { value: 'last24h', label: 'Past 24h' },
    { value: 'last7d', label: 'Past Week' },
    { value: 'lastMonth', label: 'Past Month' },
];

const LOCATION_DATA = {
    'India': ['Mumbai', 'Bangalore', 'Delhi', 'Hyderabad', 'Pune', 'Chennai', 'Kolkata', 'Noida', 'Gurgaon', 'Ahmedabad', 'Jaipur'],
    'USA': ['New York', 'San Francisco', 'Seattle', 'Austin', 'Chicago', 'Boston', 'Los Angeles', 'Denver', 'Atlanta'],
    'UK': ['London', 'Manchester', 'Birmingham', 'Edinburgh', 'Bristol', 'Leeds', 'Cambridge'],
    'Germany': ['Berlin', 'Munich', 'Hamburg', 'Frankfurt', 'Stuttgart', 'Cologne'],
    'Canada': ['Toronto', 'Vancouver', 'Montreal', 'Ottawa', 'Calgary'],
    'Remote': [],
};

function getPlatformIcon(platform) {
    const icons = {
        LinkedIn: '💼', Indeed: '🔵', Internshala: '🎓', Wellfound: '🚀', Glassdoor: '🟢',
        Otta: '⚡', Dice: '🎲', Bayt: '🌙', GulfTalent: '🏖️', NaukriGulf: '🔶', Custom: '🌐',
    };
    return icons[platform] || '🌍';
}

export default function AdvancedFilters({ filters, setFilters, stats, onScrape, scraping }) {
    const platforms = stats?.platforms || [];

    // ScrapeMind AI God Mode
    const [matchScore, setMatchScore] = useState(70);
    const [autoApply, setAutoApply] = useState(false);
    const [visaSponsorship, setVisaSponsorship] = useState(false);

    // Custom Scrape State
    const [customUrl, setCustomUrl] = useState('');
    const [customScraping, setCustomScraping] = useState(false);
    const [showCustomInput, setShowCustomInput] = useState(false);

    // Suggestions State
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);

    // ---- HANDLERS ----
    const handleChange = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
    };

    const handleSearchChange = async (value) => {
        handleChange('keyword', value);

        if (value.length >= 2) {
            try {
                const res = await fetchSuggestions(value);
                if (res.success) {
                    setSuggestions(res.suggestions || []);
                    setShowSuggestions(true);
                }
            } catch (err) {
                console.error("Error fetching suggestions:", err);
            }
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    };

    const handleSuggestionClick = (value) => {
        handleChange('keyword', value);
        setShowSuggestions(false);
    };

    const toggleArrayItem = (key, item) => {
        const currentArr = filters[key] ? filters[key].split(',').filter(Boolean) : [];
        if (currentArr.includes(item)) {
            handleChange(key, currentArr.filter(i => i !== item).join(','));
        } else {
            handleChange(key, [...currentArr, item].join(','));
        }
    };

    const handleClearAll = () => {
        setFilters({ page: 1, limit: 20, platform: '', keyword: '', location: '', sort: 'newest', dateRange: '', experience: '', workMode: '', techStack: '', country: '', city: '' });
        setMatchScore(70);
        setAutoApply(false);
        setVisaSponsorship(false);
        setShowCustomInput(false);
        setSuggestions([]);
        setShowSuggestions(false);
    };

    const handlePlatformSelect = (platform) => {
        if (platform === 'Custom') {
            setShowCustomInput(true);
            handleChange('platform', ''); // Don't actually filter by 'Custom' platform
        } else {
            setShowCustomInput(false);
            handleChange('platform', platform);
        }
    }

    // ---- REUSABLE MICRO-COMPONENTS ----
    const CustomCheckbox = ({ checked, onChange, label }) => (
        <motion.div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => onChange(!checked)}
            whileTap={{ scale: 0.98 }}
        >
            <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-300 ${checked
                ? 'bg-blue-500 border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)] dark:shadow-[0_0_10px_rgba(59,130,246,0.5)]'
                : 'bg-white border-gray-300 dark:bg-white/5 dark:border-white/5 group-hover:border-blue-400 dark:group-hover:border-white/20'
                }`}>
                <AnimatePresence>
                    {checked && (
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                            <Check size={14} className="text-white" strokeWidth={3} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
            <span className={`text-sm tracking-wide transition-colors duration-300 ${checked ? 'text-gray-900 dark:text-white font-medium' : 'text-gray-600 dark:text-gray-400 group-hover:text-gray-800 dark:group-hover:text-gray-200'}`}>
                {label}
            </span>
        </motion.div>
    );

    const CustomToggle = ({ checked, onChange, label, accent = 'blue' }) => {
        const bgAccent = accent === 'purple' ? 'bg-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.4)]' : 'bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.4)]';
        return (
            <motion.div
                className="flex items-center justify-between cursor-pointer group"
                onClick={() => onChange(!checked)}
                whileTap={{ scale: 0.98 }}
            >
                <span className={`text-sm tracking-wide transition-colors duration-300 ${checked ? 'text-gray-900 dark:text-white font-medium' : 'text-gray-600 dark:text-gray-400 group-hover:text-gray-800 dark:group-hover:text-gray-200'}`}>
                    {label}
                </span>
                <div className={`w-10 h-5 rounded-full p-0.5 transition-colors duration-300 ${checked ? bgAccent : 'bg-gray-300 dark:bg-white/10'}`}>
                    <motion.div
                        layout
                        className="w-4 h-4 bg-white rounded-full shadow-sm"
                        animate={{ x: checked ? 20 : 0 }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                </div>
            </motion.div>
        );
    };

    const Accordion = ({ title, defaultOpen = false, children }) => {
        const [isOpen, setIsOpen] = useState(defaultOpen);
        return (
            <div className="border-b border-gray-200 dark:border-white/5 py-4">
                <button
                    className="w-full flex items-center justify-between text-sm font-semibold tracking-wide text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    {title}
                    <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ type: 'spring', stiffness: 200 }}>
                        <ChevronDown size={16} className="text-gray-500" />
                    </motion.div>
                </button>
                <AnimatePresence initial={false}>
                    {isOpen && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: "easeInOut" }}
                            className="overflow-hidden"
                        >
                            <div className="pt-4 space-y-3">
                                {children}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    };

    return (
        <div className="flex flex-col h-full text-slate-900 dark:text-white mx-[-20px] px-[20px] pb-10">
            {/* Scrape Actions Group */}
            <div className="space-y-4 mb-8">
                <button
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3.5 rounded-xl font-bold tracking-wider text-sm transition-all duration-300 shadow-[0_4px_14px_0_rgba(59,130,246,0.39)] hover:shadow-[0_6px_20px_rgba(59,130,246,0.23)] flex items-center justify-center gap-2 disabled:opacity-70"
                    onClick={() => onScrape()}
                    disabled={scraping}
                >
                    {scraping ? '⏳ SCRAPING...' : '🚀 RUN SCRAPER'}
                </button>
            </div>

            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-200 dark:border-white/5 shrink-0">
                <h2 className="text-sm font-bold tracking-widest text-slate-800 dark:text-gray-200">ADVANCED FILTERS</h2>
                <button
                    onClick={handleClearAll}
                    className="text-[10px] text-gray-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white transition-colors uppercase tracking-widest font-bold bg-gray-100 dark:bg-white/5 px-2 py-1 rounded-md"
                >
                    Clear
                </button>
            </div>

            {/* Scrollable Content */}
            <div className="py-6 space-y-6">

                {/* Platform Selection */}
                <div>
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-3 ml-1">Platform</h3>
                    <div className="flex flex-wrap gap-2">
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handlePlatformSelect('')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-300 ${(!filters.platform && !showCustomInput)
                                ? 'bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-500/10 dark:text-blue-400 border dark:border-blue-500/50'
                                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 dark:bg-white/5 dark:text-gray-400 dark:border-transparent dark:hover:bg-white/10'
                                }`}
                        >
                            🌐 All Options
                        </motion.button>
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handlePlatformSelect('Custom')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-300 ${showCustomInput
                                ? 'bg-purple-100 text-purple-700 border-purple-300 dark:bg-purple-500/10 dark:text-purple-400 border dark:border-purple-500/50'
                                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 dark:bg-white/5 dark:text-gray-400 dark:border-transparent dark:hover:bg-white/10'
                                }`}
                        >
                            ✨ Custom Scrape
                        </motion.button>
                        {platforms.map(p => (
                            <motion.button
                                key={p.platform}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handlePlatformSelect(p.platform)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-300 ${(filters.platform === p.platform && !showCustomInput)
                                    ? 'bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-500/10 dark:text-blue-400 border dark:border-blue-500/50'
                                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 dark:bg-white/5 dark:text-gray-400 dark:border-transparent dark:hover:bg-white/10'
                                    }`}
                            >
                                {getPlatformIcon(p.platform)} {p.platform} <span className="opacity-50 ml-1 text-[10px]">({p.count})</span>
                            </motion.button>
                        ))}
                    </div>

                    {/* Custom Scrape Input - Only visible when Custom is selected */}
                    <AnimatePresence>
                        {showCustomInput && (
                            <motion.div
                                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                                animate={{ opacity: 1, height: 'auto', marginTop: 12 }}
                                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="bg-purple-50 dark:bg-white/[0.02] p-4 rounded-xl border border-purple-100 dark:border-white/5 shadow-inner">
                                    <div className="flex flex-col gap-3">
                                        <input
                                            type="url"
                                            placeholder="Paste career URL..."
                                            value={customUrl}
                                            onChange={(e) => setCustomUrl(e.target.value)}
                                            className="w-full bg-white dark:bg-[#0a0a0a] border border-gray-300 dark:border-white/5 rounded-lg py-2.5 px-3 text-sm text-slate-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all shadow-sm"
                                        />
                                        <button
                                            className="w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white py-2.5 rounded-lg font-bold tracking-wide text-xs transition-all hover:opacity-90 disabled:opacity-50 shadow-md flex justify-center items-center gap-2"
                                            onClick={async () => {
                                                if (!customUrl) return;
                                                setCustomScraping(true);
                                                try {
                                                    const { triggerCustomScrape } = await import('../services/api');
                                                    const result = await triggerCustomScrape(customUrl);
                                                    if (result.success) {
                                                        onScrape({ isCustom: true, message: result.message });
                                                        setCustomUrl('');
                                                    }
                                                } catch (err) {
                                                    onScrape({ isCustom: true, error: true });
                                                } finally {
                                                    setCustomScraping(false);
                                                }
                                            }}
                                            disabled={customScraping || !customUrl}
                                        >
                                            {customScraping ? '✨ EXTRACTING JOBS...' : '✨ EXTRACT FROM URL'}
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* 1. Smart Search Bar with Autocomplete */}
                <div className="relative z-50">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 group-focus-within:text-blue-500 transition-colors" size={18} />
                        <input
                            type="text"
                            placeholder="Search roles, companies..."
                            value={filters.keyword || ''}
                            onChange={e => handleSearchChange(e.target.value)}
                            onFocus={() => {
                                if (suggestions.length > 0) setShowSuggestions(true);
                            }}
                            className="w-full bg-gray-50 dark:bg-white/[0.03] border border-gray-200 dark:border-white/5 rounded-xl py-3 pl-10 pr-4 text-sm text-slate-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all shadow-inner relative z-10"
                        />
                        {filters.keyword && (
                            <button
                                onClick={() => {
                                    handleChange('keyword', '');
                                    setSuggestions([]);
                                    setShowSuggestions(false);
                                }}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 z-10"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    {/* Suggestions Dropdown */}
                    <AnimatePresence>
                        {showSuggestions && suggestions.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-xl shadow-xl overflow-hidden z-50 py-1"
                            >
                                {suggestions.map((item, idx) => (
                                    <div
                                        key={idx}
                                        onClick={() => handleSuggestionClick(item.value)}
                                        className="px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer flex flex-col transition-colors border-b border-gray-100 dark:border-white/5 last:border-0"
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">{item.type}</span>
                                            <span className="text-sm font-medium text-slate-800 dark:text-gray-200">{item.value}</span>
                                        </div>
                                    </div>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* 1.5. Location Filters (Country & City) */}
                <div>
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-3 ml-1">Location</h3>
                    <div className="flex flex-col gap-4">
                        {/* Country Select */}
                        <div className="relative group">
                            <select
                                value={filters.country || ''}
                                onChange={e => {
                                    handleChange('country', e.target.value);
                                    handleChange('city', ''); // Reset city when country changes
                                }}
                                className="w-full bg-gray-50 dark:bg-white/[0.03] border border-gray-200 dark:border-white/5 rounded-xl py-3 px-4 text-sm text-slate-900 dark:text-gray-100 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all shadow-inner appearance-none cursor-pointer"
                            >
                                <option value="" className="text-gray-500 dark:bg-[#111]">🌍 All Countries</option>
                                {Object.keys(LOCATION_DATA).map(country => (
                                    <option key={country} value={country} className="dark:bg-[#111]">{country}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                        </div>

                        {/* City Chips */}
                        {filters.country && LOCATION_DATA[filters.country]?.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-1">
                                {LOCATION_DATA[filters.country].map(city => {
                                    const isActive = (filters.city || '').includes(city);
                                    return (
                                        <motion.button
                                            key={city}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => toggleArrayItem('city', city)}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-300 ${isActive
                                                ? 'bg-purple-100 text-purple-700 border-purple-300 dark:bg-purple-500/10 dark:text-purple-400 border dark:border-purple-500/50 dark:shadow-[0_0_10px_rgba(168,85,247,0.2)]'
                                                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 dark:bg-white/5 dark:text-gray-400 dark:border-transparent dark:hover:bg-white/10 dark:hover:text-gray-200'
                                                }`}
                                        >
                                            {city}
                                        </motion.button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* 2. Work Mode (Pills) */}
                <div>
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-3 ml-1">Work Mode</h3>
                    <div className="flex flex-wrap gap-2">
                        {['Remote', 'Hybrid', 'OnSite'].map(mode => {
                            const isActive = (filters.location || '').includes(mode);
                            return (
                                <motion.button
                                    key={mode}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => toggleArrayItem('location', mode)}
                                    className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all duration-300 ${isActive
                                        ? 'bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-500/10 dark:text-blue-400 border dark:border-blue-500/50 dark:shadow-[0_0_10px_rgba(59,130,246,0.2)]'
                                        : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 dark:bg-white/5 dark:text-gray-400 dark:border-transparent dark:hover:bg-white/10 dark:hover:text-gray-200'
                                        }`}
                                >
                                    {mode}
                                </motion.button>
                            );
                        })}
                    </div>
                </div>

                {/* 3. Experience Level */}
                <div className="space-y-3 pt-2">
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-4 ml-1">Experience</h3>
                    <CustomCheckbox checked={(filters.experience || '').includes('Fresher')} onChange={() => toggleArrayItem('experience', 'Fresher')} label="Fresher (0-2y)" />
                    <CustomCheckbox checked={(filters.experience || '').includes('Mid')} onChange={() => toggleArrayItem('experience', 'Mid')} label="Mid-Level (3-5y)" />
                    <CustomCheckbox checked={(filters.experience || '').includes('Senior')} onChange={() => toggleArrayItem('experience', 'Senior')} label="Senior (6y+)" />
                </div>

                {/* 4. Advanced Accordions */}
                <Accordion title="Date Posted">
                    <div className="space-y-3">
                        {DATE_RANGES.map(range => (
                            <div key={range.value} className="flex items-center gap-3 cursor-pointer group" onClick={() => handleChange('dateRange', range.value)}>
                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors duration-300 ${(filters.dateRange || '') === range.value ? 'border-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]' : 'border-gray-300 dark:border-white/20 group-hover:border-blue-400 dark:group-hover:border-white/40'
                                    }`}>
                                    <AnimatePresence>
                                        {(filters.dateRange || '') === range.value && (
                                            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="w-2 h-2 rounded-full bg-blue-500" />
                                        )}
                                    </AnimatePresence>
                                </div>
                                <span className={`text-sm tracking-wide transition-colors ${(filters.dateRange || '') === range.value ? 'text-gray-900 dark:text-white font-medium' : 'text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-200'}`}>
                                    {range.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </Accordion>

                {/* 5. ScrapeMind AI God Mode */}
                <div className="relative mt-8 p-6 rounded-2xl bg-gray-50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/5 overflow-hidden group mb-10 shadow-sm">
                    {/* Glowing background meshes - Dark mode only basically */}
                    <div className="hidden dark:block absolute inset-0 bg-gradient-to-br from-purple-500/5 to-blue-500/5 opacity-50 pointer-events-none" />
                    <div className="hidden dark:block absolute -top-24 -right-24 w-48 h-48 bg-purple-500/20 blur-[50px] rounded-full pointer-events-none group-hover:bg-purple-500/30 transition-colors duration-700" />

                    <div className="relative z-10 space-y-6">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-xl filter dark:drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]">✨</span>
                            <h3 className="text-sm tracking-widest font-black bg-gradient-to-r from-purple-500 to-blue-500 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent uppercase">
                                ScrapeMind AI
                            </h3>
                        </div>

                        {/* Custom Range Slider */}
                        <div>
                            <div className="flex justify-between items-center mb-3">
                                <label className="text-xs font-semibold tracking-wide text-gray-500 dark:text-gray-400">Match Score</label>
                                <span className="text-xs font-bold text-purple-700 dark:text-purple-400 px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-500/10 border border-purple-200 dark:border-purple-500/20">
                                    {matchScore}%+
                                </span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={matchScore}
                                onChange={e => setMatchScore(parseInt(e.target.value))}
                                className="w-full appearance-none h-1.5 rounded-full bg-gray-300 dark:bg-white/10 outline-none"
                                style={{
                                    background: `linear-gradient(to right, #a855f7 0%, #3b82f6 ${matchScore}%, transparent ${matchScore}%, transparent 100%)`
                                }}
                            />
                        </div>

                        <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-white/5">
                            <CustomToggle checked={autoApply} onChange={setAutoApply} label="Auto-Apply Ready" accent="purple" />
                            <CustomToggle checked={visaSponsorship} onChange={setVisaSponsorship} label="Visa Sponsorship" accent="purple" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
