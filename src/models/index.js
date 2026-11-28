const sequelize = require('../config/database');
const Job = require('./Job');
const ScraperRun = require('./ScraperRun');
const UserProfile = require('./UserProfile');
const Resume = require('./Resume');
const Newsletter = require('./Newsletter');
const Schedule = require('./Schedule');

// No associations — the DB does not have a scraperRunId foreign key in jobs

/**
 * Sync all models with the database.
 * Creates tables if they don't exist, does not alter existing ones.
 */
async function syncDatabase() {
    try {
        await sequelize.authenticate();
        console.log('✅ Database connection established.');
        await sequelize.sync({ alter: true });
        console.log('✅ All models synced.');
    } catch (error) {
        const detail = error.message || error.original?.code || error.parent?.code || error.name || String(error);
        console.error('❌ Database sync failed:', detail);
        throw error;
    }
}

module.exports = {
    sequelize,
    Job,
    ScraperRun,
    UserProfile,
    Resume,
    Newsletter,
    Schedule,
    syncDatabase,
};
