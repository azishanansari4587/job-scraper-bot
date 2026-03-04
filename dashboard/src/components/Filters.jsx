import React, { useState, useMemo } from 'react';

const LOCATION_DATA = {
    'India': ['Mumbai', 'Bangalore', 'Delhi', 'Hyderabad', 'Pune', 'Chennai', 'Kolkata', 'Noida', 'Gurgaon', 'Ahmedabad', 'Jaipur'],
    'USA': ['New York', 'San Francisco', 'Seattle', 'Austin', 'Chicago', 'Boston', 'Los Angeles', 'Denver', 'Atlanta'],
    'UK': ['London', 'Manchester', 'Birmingham', 'Edinburgh', 'Bristol', 'Leeds', 'Cambridge'],
    'Germany': ['Berlin', 'Munich', 'Hamburg', 'Frankfurt', 'Stuttgart', 'Cologne'],
    'Canada': ['Toronto', 'Vancouver', 'Montreal', 'Ottawa', 'Calgary'],
    'Remote': [],
};

const EXPERIENCE_LEVELS = [
    { value: '', label: 'All Levels' },
    { value: 'Internship', label: '🎓 Internship' },
    { value: 'Fresher', label: '🌱 Fresher (0–1 year)' },
    { value: 'Junior', label: '💡 Junior (1–3 years)' },
    { value: 'Mid', label: '⚡ Mid-Level (3–5 years)' },
    { value: 'Senior', label: '🔥 Senior (5–10 years)' },
    { value: 'Lead', label: '👑 Lead / Expert (10+ years)' },
];

const DATE_RANGES = [
    { value: '', label: 'All Time' },
    { value: 'last24h', label: '🕐 Last 24 Hours' },
    { value: 'last7d', label: '📅 Last 7 Days' },
    { value: 'lastMonth', label: '📆 Last Month' },
    { value: 'last3Months', label: '🗓️ Last 3 Months' },
];

export default function Filters({ filters, setFilters, stats, onScrape, scraping }) {
    const platforms = stats?.platforms || [];
    const [selectedCountry, setSelectedCountry] = useState('');
    const [selectedCities, setSelectedCities] = useState([]);
    const [customUrl, setCustomUrl] = useState('');
    const [customScraping, setCustomScraping] = useState(false);

    const availableCities = useMemo(() => {
        if (!selectedCountry || selectedCountry === 'Remote') return [];
        return LOCATION_DATA[selectedCountry] || [];
    }, [selectedCountry]);

    const handleChange = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
    };

    const handleCountryChange = (country) => {
        setSelectedCountry(country);
        setSelectedCities([]);
        if (country === 'Remote') {
            handleChange('location', 'Remote');
        } else if (!country) {
            handleChange('location', '');
        } else {
            handleChange('location', '');
        }
    };

    const handleCityToggle = (city) => {
        setSelectedCities((prev) => {
            const newCities = prev.includes(city)
                ? prev.filter((c) => c !== city)
                : [...prev, city];
            // Update location filter with comma-separated cities
            handleChange('location', newCities.join(','));
            return newCities;
        });
    };

    const clearFilters = () => {
        setFilters({ page: 1, limit: 20, platform: '', keyword: '', location: '', sort: 'newest', dateRange: '' });
        setSelectedCountry('');
        setSelectedCities([]);
    };

    return (
        <>
            {/* Brand */}
            <div className="brand">
                <div className="brand-icon">🤖</div>
                <div>
                    <h1>Job Scraper</h1>
                    <p>Multi-platform bot</p>
                </div>
            </div>

            {/* Scrape Button */}
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={onScrape} disabled={scraping}>
                {scraping ? '⏳ Scraping...' : '🚀 Run Scraper'}
            </button>

            {/* Platform Filter */}
            <div className="filter-section">
                <h3>Platforms</h3>
                <div className="platform-chips">
                    <button
                        className={`platform-chip ${!filters.platform ? 'active' : ''}`}
                        onClick={() => handleChange('platform', '')}
                    >
                        <span>🌐 All Platforms</span>
                        <span className="chip-count">{stats?.totalJobs || 0}</span>
                    </button>
                    {platforms.map((p) => (
                        <button
                            key={p.platform}
                            className={`platform-chip ${filters.platform === p.platform ? 'active' : ''}`}
                            onClick={() => handleChange('platform', p.platform)}
                        >
                            <span>{getPlatformIcon(p.platform)} {p.platform}</span>
                            <span className="chip-count">{p.count}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Custom Website Scraper */}
            <div className="filter-section custom-scrape-section">
                <h3>Try Any Website / Startup</h3>
                <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '10px' }}>
                    Paste a career page URL (like linear.app/careers) and our AI will try to extract the jobs.
                </p>
                <div className="filter-group">
                    <input
                        className="filter-input"
                        type="url"
                        placeholder="https://example.com/careers"
                        value={customUrl}
                        onChange={(e) => setCustomUrl(e.target.value)}
                    />
                </div>
                <button
                    className="btn btn-primary"
                    style={{ width: '100%', background: 'linear-gradient(to right, #8b5cf6, #3b82f6)' }}
                    onClick={async () => {
                        if (!customUrl) return;
                        setCustomScraping(true);
                        try {
                            const { triggerCustomScrape } = await import('../services/api');
                            const result = await triggerCustomScrape(customUrl);
                            // Need to notify parent to reload jobs
                            if (result.success) onScrape({ isCustom: true, message: result.message });
                        } catch (err) {
                            console.error(err);
                            onScrape({ isCustom: true, error: true }); // trigger toast in parent
                        } finally {
                            setCustomScraping(false);
                            setCustomUrl('');
                        }
                    }}
                    disabled={customScraping || !customUrl}
                >
                    {customScraping ? '✨ Extracting Jobs...' : '✨ Scrape Custom URL'}
                </button>
            </div>

            {/* Search & Filters */}
            <div className="filter-section">
                <h3>Filters</h3>

                {/* Keyword */}
                <div className="filter-group">
                    <label>🔍 Keyword</label>
                    <input
                        className="filter-input"
                        type="text"
                        placeholder="React, Node.js, Python..."
                        value={filters.keyword || ''}
                        onChange={(e) => handleChange('keyword', e.target.value)}
                    />
                </div>

                {/* Date Range */}
                <div className="filter-group">
                    <label>🕐 Time Period</label>
                    <select
                        className="filter-input"
                        value={filters.dateRange || ''}
                        onChange={(e) => handleChange('dateRange', e.target.value)}
                    >
                        {DATE_RANGES.map((r) => (
                            <option key={r.value} value={r.value}>{r.label}</option>
                        ))}
                    </select>
                </div>

                {/* Experience Level */}
                <div className="filter-group">
                    <label>📋 Experience Level</label>
                    <select
                        className="filter-input"
                        value={filters.experience || ''}
                        onChange={(e) => handleChange('experience', e.target.value)}
                    >
                        {EXPERIENCE_LEVELS.map((l) => (
                            <option key={l.value} value={l.value}>{l.label}</option>
                        ))}
                    </select>
                </div>

                {/* Location — Country */}
                <div className="filter-group">
                    <label>🌍 Country</label>
                    <select
                        className="filter-input"
                        value={selectedCountry}
                        onChange={(e) => handleCountryChange(e.target.value)}
                    >
                        <option value="">All Locations</option>
                        {Object.keys(LOCATION_DATA).map((country) => (
                            <option key={country} value={country}>{country}</option>
                        ))}
                    </select>
                </div>

                {/* Location — Cities (multi-select chips) */}
                {availableCities.length > 0 && (
                    <div className="filter-group">
                        <label>🏙️ Cities <span className="label-hint">(select multiple)</span></label>
                        <div className="city-chips">
                            {availableCities.map((city) => (
                                <button
                                    key={city}
                                    className={`city-chip ${selectedCities.includes(city) ? 'active' : ''}`}
                                    onClick={() => handleCityToggle(city)}
                                >
                                    {city}
                                    {selectedCities.includes(city) && <span className="city-check">✓</span>}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Sort */}
                <div className="filter-group">
                    <label>📑 Sort By</label>
                    <select
                        className="filter-input"
                        value={filters.sort || 'newest'}
                        onChange={(e) => handleChange('sort', e.target.value)}
                    >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                    </select>
                </div>
            </div>

            {/* Clear */}
            <button className="btn btn-ghost" style={{ width: '100%' }} onClick={clearFilters}>
                ✖ Clear Filters
            </button>
        </>
    );
}

function getPlatformIcon(platform) {
    const icons = {
        LinkedIn: '💼',
        Indeed: '🔵',
        Internshala: '🎓',
        Wellfound: '🚀',
        Glassdoor: '🟢',
        Otta: '⚡',
        Dice: '🎲',
        Bayt: '🌙',
        GulfTalent: '🏖️',
        NaukriGulf: '🔶',
        Custom: '🌐',
    };
    return icons[platform] || '🌍';
}
