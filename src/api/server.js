const express = require('express');
const cors = require('cors');
const config = require('../config/env');
const jobRoutes = require('./routes/jobRoutes');
const scrapeRoutes = require('./routes/scrapeRoutes');
const codeRoutes = require('./routes/codeRoutes');

function createServer() {
    const app = express();

    // Middleware
    // Behind nginx/Cloudflare set TRUST_PROXY=1 (number of proxies) so req.ip is the visitor, not the proxy.
    if (/^\d+$/.test(process.env.TRUST_PROXY || '')) app.set('trust proxy', Number(process.env.TRUST_PROXY));
    app.use(cors());
    app.use(express.json());

    // Health check
    app.get('/api/health', (req, res) => {
        res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    // Routes
    app.use('/api/public', require('./routes/publicRoutes')); // no auth: read-only job pool
    app.use('/api/jobs', jobRoutes);
    app.use('/api/scrape', scrapeRoutes);
    app.use('/api/profile', require('./routes/profileRoutes'));
    app.use('/api/resumes', require('./routes/resumeRoutes'));
    app.use('/api/newsletter', require('./routes/newsletterRoutes'));
    app.use('/api/schedules', require('./routes/scheduleRoutes'));
    app.use('/api/applications', require('./routes/applicationRoutes'));
    app.use('/api/interview', require('./routes/interviewRoutes'));
    app.use('/api/code', codeRoutes);

    // 404 handler
    app.use((req, res) => {
        res.status(404).json({ success: false, error: 'Route not found' });
    });

    // Global error handler
    app.use((err, req, res, next) => {
        console.error('Unhandled error:', err);
        res.status(500).json({ success: false, error: 'Internal server error' });
    });

    return app;
}

function startServer() {
    config.assertRequiredEnv();
    const app = createServer();
    app.listen(config.api.port, () => {
        console.log(`🌐 API server running on http://localhost:${config.api.port}`);
    });
    return app;
}

module.exports = { createServer, startServer };
