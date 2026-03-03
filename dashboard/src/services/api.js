import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
    baseURL: API_BASE,
    timeout: 30000,
});

/**
 * Fetch paginated jobs with filters.
 */
export async function fetchJobs({ page = 1, limit = 20, platform, keyword, location, sort, dateRange } = {}) {
    const params = { page, limit };
    if (platform) params.platform = platform;
    if (keyword) params.keyword = keyword;
    if (location) params.location = location;
    if (sort) params.sort = sort;
    if (dateRange) params.dateRange = dateRange;

    const { data } = await api.get('/jobs', { params });
    return data;
}

/**
 * Fetch job statistics.
 */
export async function fetchStats() {
    const { data } = await api.get('/jobs/stats');
    return data;
}

/**
 * Fetch single job by ID.
 */
export async function fetchJob(id) {
    const { data } = await api.get(`/jobs/${id}`);
    return data;
}

/**
 * Trigger a manual scrape.
 */
export async function triggerScrape({ platform, keyword, location } = {}) {
    const { data } = await api.post('/scrape', { platform, keyword, location });
    return data;
}

/**
 * Fetch available platforms.
 */
export async function fetchPlatforms() {
    const { data } = await api.get('/scrape/platforms');
    return data;
}
