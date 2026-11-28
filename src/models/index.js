const sequelize = require('../config/database');
const { runMigrations } = require('../migrations/runner');
const Job = require('./Job');
const ScraperRun = require('./ScraperRun');
const UserProfile = require('./UserProfile');
const Resume = require('./Resume');
const Newsletter = require('./Newsletter');
const Schedule = require('./Schedule');
const Application = require('./Application');

// No associations — the DB does not have a scraperRunId foreign key in jobs

/**
 * Sync missing tables and run pending SQL migrations.
 */
async function syncDatabase() {
    try {
        await sequelize.authenticate();
        console.log('✅ Database connection established.');
        await sequelize.sync();
        await runMigrations(sequelize);
        console.log('✅ All models synced and migrations applied.');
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
    Application,
    syncDatabase,
};
