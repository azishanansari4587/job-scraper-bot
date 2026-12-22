import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
    baseURL: API_BASE,
    timeout: 120000,
});

/**
 * Configure Axios to attach the Clerk JWT token automatically.
 * Call this from the main App component once Clerk is loaded.
 */
export const setupAxiosInterceptors = (getToken) => {
    api.interceptors.request.use(async (config) => {
        try {
            const token = await getToken();
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        } catch (error) {
            console.error("Failed to fetch Clerk token for API request", error);
        }
        return config;
    });
};

/**
 * Fetch paginated jobs with filters.
 */
export async function fetchJobs({
    page = 1,
    limit = 20,
    platform,
    keyword,
    location,
    country,
    emirate,
    city,
    category,
    subCategory,
    fitLevel,
    hideExperienced,
    walkIn,
    applyToday,
    hideAgency,
    salaryMin,
    salaryMax,
    experience,
    visaTag,
    hasEmail,
    hideHighScam,
    minMatchScore,
    sort,
    dateRange,
} = {}) {
    const params = { page, limit };
    if (platform) params.platform = platform;
    if (keyword) params.keyword = keyword;
    if (location) params.location = location;
    if (country) params.country = country;
    if (emirate) params.emirate = emirate;
    if (city) params.city = city;
    if (category) params.category = category;
    if (subCategory) params.subCategory = subCategory;
    if (fitLevel) params.fitLevel = fitLevel;
    if (hideExperienced) params.hideExperienced = 'true';
    if (walkIn) params.walkIn = 'true';
    if (applyToday) params.applyToday = 'true';
    if (hideAgency) params.hideAgency = 'true';
    if (salaryMin) params.salaryMin = salaryMin;
    if (salaryMax) params.salaryMax = salaryMax;
    if (experience) params.experience = experience;
    if (visaTag) params.visaTag = visaTag;
    if (hasEmail) params.hasEmail = 'true';
    if (hideHighScam) params.hideHighScam = 'true';
    if (minMatchScore && Number(minMatchScore) > 0) params.minMatchScore = minMatchScore;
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
 * Fetch autocomplete suggestions for roles/companies.
 */
export async function fetchSuggestions(q) {
    const { data } = await api.get('/jobs/suggestions', { params: { q } });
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
 * Trigger a manual scrape on a custom URL.
 */
export async function triggerCustomScrape(url) {
    const { data } = await api.post('/scrape/custom', { url });
    return data;
}

/**
 * Fetch available platforms.
 */
export async function fetchPlatforms() {
    const { data } = await api.get('/scrape/platforms');
    return data;
}

/**
 * Fetch the user's resume profile.
 */
export async function fetchProfile() {
    const { data } = await api.get('/profile');
    return data;
}

/**
 * Update the user's resume profile.
 */
export async function updateProfile(profileData) {
    const { data } = await api.post('/profile', profileData);
    return data;
}

/**
 * Fetch all static uploaded resumes.
 */
export async function fetchResumes() {
    const { data } = await api.get('/resumes');
    return data;
}

/**
 * Upload a new static PDF resume.
 */
export async function uploadResume(file) {
    const formData = new FormData();
    formData.append('resume', file);

    const { data } = await api.post('/resumes/upload', formData);
    return data;
}

/**
 * Delete a static resume.
 */
export async function deleteResume(id) {
    const { data } = await api.delete(`/resumes/${id}`);
    return data;
}

/**
 * Fetch a single static resume (including its parsed text).
 */
export async function getResume(id) {
    const { data } = await api.get(`/resumes/${id}`);
    return data;
}

/**
 * Update the parsed text of a static resume.
 */
export async function updateResumeText(id, parsedText) {
    const { data } = await api.put(`/resumes/${id}`, { parsedText });
    return data;
}

/**
 * Trigger ATS analysis on a specific resume.
 */
export async function analyzeResume(id) {
    const { data } = await api.post(`/resumes/${id}/analyze`);
    return data;
}

// ─── SCHEDULES ───

export async function fetchSchedules() {
    const { data } = await api.get('/schedules');
    return data;
}

export async function createSchedule(scheduleData) {
    const { data } = await api.post('/schedules', scheduleData);
    return data;
}

export async function updateSchedule(id, scheduleData) {
    const { data } = await api.put(`/schedules/${id}`, scheduleData);
    return data;
}

export async function deleteSchedule(id) {
    const { data } = await api.delete(`/schedules/${id}`);
    return data;
}

// ─── AI MOCK INTERVIEW ───

/**
 * Start a new interview session.
 */
export async function startInterviewSession(config, scrapedJob = null, userResume = null) {
    const { data } = await api.post('/interview/start', { config, scrapedJob, userResume });
    return data;
}

/**
 * Send the user's answer and get the next question.
 */
export async function sendInterviewChat(sessionId, answer) {
    const { data } = await api.post('/interview/chat', { sessionId, answer });
    return data;
}

/**
 * End the interview session and trigger the final evaluation.
 */
export async function endInterviewSession(sessionId) {
    const { data } = await api.post('/interview/end', { sessionId });
    return data;
}

/**
 * Execute local code in temporary backend sandbox
 */
export async function runCode(language, code) {
    const { data } = await api.post('/code/run', { language, code });
    return data;
}

// ─── JOB ANALYSIS & APPLICATION QUEUE ───

export async function analyzeJobById(id) {
    const { data } = await api.post(`/jobs/${id}/analyze`);
    return data;
}

export async function prepareJobApplication(id) {
    const { data } = await api.post(`/jobs/${id}/prepare-application`);
    return data;
}

export async function updateJobStatus(id, status) {
    const { data } = await api.patch(`/jobs/${id}/status`, { status });
    return data;
}

export async function fetchApplications() {
    const { data } = await api.get('/applications');
    return data;
}

export async function approveAndSendApplication(id, payload = {}) {
    const { data } = await api.post(`/applications/${id}/approve-and-send`, payload);
    return data;
}

export async function skipApplication(id) {
    const { data } = await api.post(`/applications/${id}/skip`);
    return data;
}

export async function fetchApplicationPdfBlobUrl(id) {
    const response = await api.get(`/applications/${id}/pdf`, { responseType: 'blob' });
    return URL.createObjectURL(response.data);
}

export async function fetchSkillGap(includeExperienced = false) {
    const { data } = await api.get('/jobs/skill-gap', { params: { includeExperienced: includeExperienced ? 'true' : 'false' } });
    return data;
}


// ─── PUBLIC PORTAL (no login needed) ───
export async function fetchPublicJobs(params = {}) {
    const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));
    const { data } = await api.get('/public/jobs', { params: clean });
    return data;
}

export async function fetchPublicJob(id) {
    const { data } = await api.get(`/public/jobs/${id}`);
    return data;
}

// Starts a live scrape for what the visitor searched; returns { status }.
export async function startLiveSearch({ keyword, emirate }) {
    const { data } = await api.post('/public/search', { keyword, emirate });
    return data;
}

export async function fetchLiveStatus({ keyword, emirate }) {
    const { data } = await api.get('/public/search/status', { params: { keyword, emirate: emirate || undefined } });
    return data;
}
