const cron = require('node-cron');
const config = require('../config/env');
const ScraperManager = require('../scrapers/ScraperManager');
const EmailNotifier = require('../notifications/emailNotifier');
const TelegramNotifier = require('../notifications/telegramNotifier');

/**
 * Scheduler — Runs scrapers on a cron schedule and triggers notifications.
 */
class Scheduler {
    constructor() {
        this.scraperManager = new ScraperManager();
        this.emailNotifier = new EmailNotifier();
        this.telegramNotifier = new TelegramNotifier();
        this.task = null;
    }

    start() {
        // Initialize notifiers
        this.emailNotifier.initialize();
        this.telegramNotifier.initialize();

        const cronExpression = config.scheduler.cron;
        console.log(`⏰ Scheduler started with cron: ${cronExpression}`);

        this.task = cron.schedule(cronExpression, async () => {
            console.log(`\n${'='.repeat(50)}`);
            console.log(`⏰ Scheduled scrape triggered at ${new Date().toISOString()}`);
            console.log(`${'='.repeat(50)}\n`);

            try {
                const newJobs = await this.scraperManager.runAll(
                    config.scraper.defaultKeyword,
                    config.scraper.defaultLocation
                );

                // Send notifications if new jobs found
                if (newJobs.length > 0) {
                    await this.emailNotifier.sendDailyDigest(newJobs);
                    await this.telegramNotifier.sendJobAlerts(newJobs);
                }

                console.log(`\n✅ Scheduled scrape complete. ${newJobs.length} new jobs.\n`);
            } catch (error) {
                console.error('❌ Scheduled scrape failed:', error.message);
            }
        });
    }

    stop() {
        if (this.task) {
            this.task.stop();
            console.log('⏰ Scheduler stopped');
        }
    }
}

module.exports = Scheduler;
