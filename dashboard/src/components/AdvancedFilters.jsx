import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, Check, X } from 'lucide-react';
import { fetchSuggestions, triggerCustomScrape } from '../services/api';

const DATE_RANGES = [
    { value: '', label: 'Any Time' },
    { value: 'last24h', label: 'Past 24h' },
    { value: 'last7d', label: 'Past Week' },
    { value: 'lastMonth', label: 'Past Month' },
];

const LOCATION_DATA = {
    'UAE': ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'],
    'Saudi Arabia': ['Riyadh', 'Jeddah', 'Dammam', 'Khobar', 'NEOM'],
    'Qatar': ['Doha', 'Lusail'],
    'Kuwait': ['Kuwait City', 'Hawalli', 'Salmiya'],
    'Oman': ['Muscat', 'Sohar', 'Salalah'],
    'Bahrain': ['Manama', 'Muharraq'],
    'Remote': [],
};

const SUBCATEGORIES = {
    IT: [
        { key: 'IT_SUPPORT', label: 'IT Support / Helpdesk' },
        { key: 'WEB', label: 'Web / Software (Junior)' },
        { key: 'OTHER', label: 'Other IT' },
    ],
    NON_IT: [
        { key: 'WAREHOUSE', label: 'Warehouse / Store / Logistics' },
        { key: 'DATA_ENTRY', label: 'Data Entry / Back Office' },
        { key: 'ECOM_OPS', label: 'E-commerce Operator' },
        { key: 'NON_IT', label: 'Sales / BD / Admin / Procurement' },
        { key: 'OTHER', label: 'Other Non-IT' },
    ],
};

function getPlatformIcon(platform) {
    const icons = {
        Bayt: '🌙', GulfTalent: '🏖️', NaukriGulf: '🔶', GulfJobFair: '🎪', Indeed: '🔵',
        Dubizzle: '🏠', MonsterGulf: '🟣', Laimoon: '🍋', Akhtaboot: '🐙',
        LinkedIn: '💼', Glassdoor: '🟢', Custom: '🌐',
    };
    return icons[platform] || '🌍';
}

export default function AdvancedFilters({ filters, setFilters, stats, onScrape, scraping }) {
    const platforms = stats?.platforms || [];

    const [customUrl, setCustomUrl] = useState('');
    const [customScraping, setCustomScraping] = useState(false);
    const [showCustomInput, setShowCustomInput] = useState(false);

    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);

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
                console.error('Error fetching suggestions:', err);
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
        setFilters({
            page: 1,
            limit: 20,
            platform: '',
            keyword: '',
            location: '',
            sort: 'newest',
            dateRange: '',
            experience: '',
            country: '',
            emirate: '',
            city: '',
            category: '',
            subCategory: '',
            salaryMin: '',
            salaryMax: '',
            visaTag: '',
            hasEmail: false,
            hideHighScam: true,
            hideExperienced: true,
            walkIn: false,
            applyToday: false,
            hideAgency: false,
            minMatchScore: 0,
        });
        setShowCustomInput(false);
        setSuggestions([]);
        setShowSuggestions(false);
    };

    const handlePlatformSelect = (platform) => {
        if (platform === 'Custom') {
            setShowCustomInput(true);
            handleChange('platform', '');
        } else {
            setShowCustomInput(false);
            handleChange('platform', platform);
        }
    };

    const CustomCheckbox = ({ checked, onChange, label }) => (
        <motion.div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => onChange(!checked)}
            whileTap={{ scale: 0.98 }}
        >
            <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-300 ${checked
                ? 'bg-blue-500 border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]'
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
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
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
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden"
                        >
                            <div className="pt-4 space-y-3">{children}</div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    };

    const activeSubChips = SUBCATEGORIES[filters.category] || [];

    return (
        <div className="flex flex-col h-full text-slate-900 dark:text-white mx-[-20px] px-[20px] pb-10">
            <div className="space-y-4 mb-6">
                <button
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3.5 rounded-xl font-bold tracking-wider text-sm transition-all duration-300 shadow-[0_4px_14px_0_rgba(59,130,246,0.39)] flex items-center justify-center gap-2 disabled:opacity-70"
                    onClick={() => onScrape()}
                    disabled={scraping}
                >
                    {scraping ? '⏳ SCRAPING...' : '🚀 RUN GULF SCRAPER'}
                </button>
            </div>

            <div className="flex items-center justify-between pb-4 border-b border-gray-200 dark:border-white/5 shrink-0">
                <h2 className="text-sm font-bold tracking-widest text-slate-800 dark:text-gray-200">UAE / GULF FILTERS</h2>
                <button
                    onClick={handleClearAll}
                    className="text-[10px] text-gray-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white transition-colors uppercase tracking-widest font-bold bg-gray-100 dark:bg-white/5 px-2 py-1 rounded-md"
                >
                    Clear
                </button>
            </div>

            <div className="py-5 space-y-6">
                {/* Category Tabs: All / IT / Non-IT */}
                <div>
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-3 ml-1">Job Track</h3>
                    <div className="grid grid-cols-3 gap-1.5 bg-gray-100 dark:bg-white/5 p-1 rounded-xl">
                        {[
                            { value: '', label: 'All' },
                            { value: 'IT', label: 'IT' },
                            { value: 'NON_IT', label: 'Non-IT' },
                        ].map((tab) => {
                            const active = (filters.category || '') === tab.value;
                            return (
                                <button
                                    key={tab.value || 'all'}
                                    onClick={() => {
                                        setFilters((prev) => ({ ...prev, category: tab.value, subCategory: '', page: 1 }));
                                    }}
                                    className={`py-2 rounded-lg text-xs font-bold transition-all ${active
                                        ? 'bg-blue-600 text-white shadow'
                                        : 'text-gray-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    {activeSubChips.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                            {activeSubChips.map((chip) => {
                                const isActive = (filters.subCategory || '').split(',').includes(chip.key);
                                return (
                                    <button
                                        key={chip.key}
                                        onClick={() => toggleArrayItem('subCategory', chip.key)}
                                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${isActive
                                            ? 'bg-purple-600 text-white'
                                            : 'bg-white dark:bg-white/5 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-white/10'
                                            }`}
                                    >
                                        {chip.label}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Search Bar with Autocomplete */}
                <div className="relative z-50">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" size={18} />
                        <input
                            type="text"
                            placeholder="Search roles, companies..."
                            value={filters.keyword || ''}
                            onChange={e => handleSearchChange(e.target.value)}
                            onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
                            className="w-full bg-gray-50 dark:bg-white/[0.03] border border-gray-200 dark:border-white/5 rounded-xl py-3 pl-10 pr-4 text-sm text-slate-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:border-blue-500/50"
                        />
                        {filters.keyword && (
                            <button
                                onClick={() => { handleChange('keyword', ''); setSuggestions([]); setShowSuggestions(false); }}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>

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
                                        className="px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer border-b border-gray-100 dark:border-white/5 last:border-0"
                                    >
                                        <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase mr-2">{item.type}</span>
                                        <span className="text-sm font-medium text-slate-800 dark:text-gray-200">{item.value}</span>
                                    </div>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Country & Emirate/City */}
                <div>
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-3 ml-1">GCC Country & Emirate</h3>
                    <div className="flex flex-col gap-3">
                        <div className="relative">
                            <select
                                value={filters.country || ''}
                                onChange={e => {
                                    setFilters((prev) => ({
                                        ...prev,
                                        country: e.target.value,
                                        emirate: '',
                                        city: '',
                                        page: 1,
                                    }));
                                }}
                                className="w-full bg-gray-50 dark:bg-white/[0.03] border border-gray-200 dark:border-white/5 rounded-xl py-2.5 px-4 text-sm text-slate-900 dark:text-gray-100 appearance-none cursor-pointer"
                            >
                                <option value="" className="dark:bg-[#111]">🌍 All Gulf / GCC</option>
                                {Object.keys(LOCATION_DATA).map(country => (
                                    <option key={country} value={country} className="dark:bg-[#111]">{country}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                        </div>

                        {filters.country && LOCATION_DATA[filters.country]?.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                                {LOCATION_DATA[filters.country].map(locName => {
                                    const fieldKey = filters.country === 'UAE' ? 'emirate' : 'city';
                                    const isActive = (filters[fieldKey] || '') === locName;
                                    return (
                                        <button
                                            key={locName}
                                            onClick={() => handleChange(fieldKey, isActive ? '' : locName)}
                                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${isActive
                                                ? 'bg-purple-600 text-white'
                                                : 'bg-white dark:bg-white/5 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-white/10'
                                                }`}
                                        >
                                            {locName}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* AED Salary Range */}
                <div>
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-2 ml-1">Salary (AED / month)</h3>
                    <div className="grid grid-cols-2 gap-2">
                        <input
                            type="number"
                            placeholder="Min AED"
                            value={filters.salaryMin || ''}
                            onChange={e => handleChange('salaryMin', e.target.value)}
                            className="bg-gray-50 dark:bg-white/[0.03] border border-gray-200 dark:border-white/5 rounded-xl py-2 px-3 text-xs text-slate-900 dark:text-gray-100"
                        />
                        <input
                            type="number"
                            placeholder="Max AED"
                            value={filters.salaryMax || ''}
                            onChange={e => handleChange('salaryMax', e.target.value)}
                            className="bg-gray-50 dark:bg-white/[0.03] border border-gray-200 dark:border-white/5 rounded-xl py-2 px-3 text-xs text-slate-900 dark:text-gray-100"
                        />
                    </div>
                </div>

                {/* Platform Selection */}
                <div>
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-3 ml-1">Platform</h3>
                    <div className="flex flex-wrap gap-1.5">
                        <button
                            onClick={() => handlePlatformSelect('')}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold ${(!filters.platform && !showCustomInput)
                                ? 'bg-blue-600 text-white'
                                : 'bg-white dark:bg-white/5 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-white/10'
                                }`}
                        >
                            🌐 All
                        </button>
                        <button
                            onClick={() => handlePlatformSelect('Custom')}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold ${showCustomInput
                                ? 'bg-purple-600 text-white'
                                : 'bg-white dark:bg-white/5 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-white/10'
                                }`}
                        >
                            ✨ Custom
                        </button>
                        {platforms.map(p => (
                            <button
                                key={p.platform}
                                onClick={() => handlePlatformSelect(p.platform)}
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold ${(filters.platform === p.platform && !showCustomInput)
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-white dark:bg-white/5 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-white/10'
                                    }`}
                            >
                                {getPlatformIcon(p.platform)} {p.platform} <span className="opacity-60">({p.count})</span>
                            </button>
                        ))}
                    </div>

                    {showCustomInput && (
                        <div className="mt-3 bg-purple-50 dark:bg-white/[0.02] p-3 rounded-xl border border-purple-200 dark:border-white/10 space-y-2">
                            <input
                                type="url"
                                placeholder="Paste career URL..."
                                value={customUrl}
                                onChange={(e) => setCustomUrl(e.target.value)}
                                className="w-full bg-white dark:bg-[#0a0a0a] border border-gray-300 dark:border-white/10 rounded-lg py-2 px-3 text-xs"
                            />
                            <button
                                className="w-full bg-purple-600 text-white py-2 rounded-lg font-bold text-xs disabled:opacity-50"
                                onClick={async () => {
                                    if (!customUrl) return;
                                    setCustomScraping(true);
                                    try {
                                        const result = await triggerCustomScrape(customUrl);
                                        if (result.success) {
                                            onScrape({ isCustom: true, message: result.message });
                                            setCustomUrl('');
                                        }
                                    } catch {
                                        onScrape({ isCustom: true, error: true });
                                    } finally {
                                        setCustomScraping(false);
                                    }
                                }}
                                disabled={customScraping || !customUrl}
                            >
                                {customScraping ? 'Extracting...' : 'Extract From URL'}
                            </button>
                        </div>
                    )}
                </div>

                {/* Experience Level */}
                <div className="space-y-3 pt-1">
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500 ml-1">Experience</h3>
                    <CustomCheckbox checked={(filters.experience || '').includes('Fresher')} onChange={() => toggleArrayItem('experience', 'Fresher')} label="Fresher (0-2y)" />
                    <CustomCheckbox checked={(filters.experience || '').includes('Mid')} onChange={() => toggleArrayItem('experience', 'Mid')} label="Mid-Level (3-5y)" />
                    <CustomCheckbox checked={(filters.experience || '').includes('Senior')} onChange={() => toggleArrayItem('experience', 'Senior')} label="Senior (6y+)" />
                </div>

                {/* Visa Tag & Date Posted */}
                <Accordion title="Visa & Date Posted">
                    <div>
                        <label className="text-xs text-gray-500 block mb-1">Visa / Relocation Keyword</label>
                        <input
                            type="text"
                            placeholder="e.g. visa provided, relocation"
                            value={filters.visaTag || ''}
                            onChange={e => handleChange('visaTag', e.target.value)}
                            className="w-full bg-gray-50 dark:bg-white/[0.03] border border-gray-200 dark:border-white/10 rounded-lg py-2 px-3 text-xs"
                        />
                    </div>
                    <div className="space-y-2 pt-2">
                        {DATE_RANGES.map(range => (
                            <div key={range.value} className="flex items-center gap-2 cursor-pointer" onClick={() => handleChange('dateRange', range.value)}>
                                <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${(filters.dateRange || '') === range.value ? 'border-blue-500' : 'border-gray-400'}`}>
                                    {(filters.dateRange || '') === range.value && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                                </div>
                                <span className="text-xs text-gray-700 dark:text-gray-300">{range.label}</span>
                            </div>
                        ))}
                    </div>
                </Accordion>

                {/* Live AI & Safety Filters */}
                <div className="p-4 rounded-2xl bg-gray-50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/10 space-y-4">
                    <h3 className="text-xs tracking-widest font-black text-purple-600 dark:text-purple-400 uppercase">✨ Match & Safety</h3>
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400">Min Match Score</label>
                            <span className="text-xs font-bold text-purple-600 dark:text-purple-400">{filters.minMatchScore || 0}%+</span>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            step="5"
                            value={filters.minMatchScore || 0}
                            onChange={e => handleChange('minMatchScore', parseInt(e.target.value, 10))}
                            className="w-full h-1.5 rounded-full bg-gray-300 dark:bg-white/10"
                        />
                    </div>

                    <CustomToggle
                        checked={!filters.hideExperienced}
                        onChange={(val) => handleChange('hideExperienced', !val)}
                        label="Show Experienced (3+ yrs)"
                    />
                    <CustomToggle
                        checked={Boolean(filters.applyToday)}
                        onChange={(val) => handleChange('applyToday', val)}
                        label="Apply Today (<=48h, 65%+)"
                        accent="purple"
                    />
                    <CustomToggle
                        checked={Boolean(filters.walkIn)}
                        onChange={(val) => handleChange('walkIn', val)}
                        label="Walk-Ins Only"
                    />
                    <CustomToggle
                        checked={Boolean(filters.hideAgency)}
                        onChange={(val) => handleChange('hideAgency', val)}
                        label="Hide Recruitment Agencies"
                    />
                    <CustomToggle
                        checked={Boolean(filters.hasEmail)}
                        onChange={(val) => handleChange('hasEmail', val)}
                        label="Has Contact Email"
                    />
                    <CustomToggle
                        checked={Boolean(filters.hideHighScam)}
                        onChange={(val) => handleChange('hideHighScam', val)}
                        label="Hide High Scam Risk"
                        accent="purple"
                    />
                </div>
            </div>
        </div>
    );
}
