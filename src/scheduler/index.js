const cron = require('node-cron');
const config = require('../config/env');
const ScraperManager = require('../scrapers/ScraperManager');
const EmailNotifier = require('../notifications/emailNotifier');
const TelegramNotifier = require('../notifications/telegramNotifier');
const { Schedule } = require('../models');

/**
 * Scheduler — Runs scrapers on a cron schedule and triggers notifications.
 * Supports both the global .env cron AND per-user schedules from the DB.
 */
class Scheduler {
    constructor() {
        this.scraperManager = new ScraperManager();
        this.emailNotifier = new EmailNotifier();
        this.telegramNotifier = new TelegramNotifier();
        this.globalTask = null;
        this.userTask = null;
    }

    start() {
        // Initialize notifiers
        this.emailNotifier.initialize();
        this.telegramNotifier.initialize();

        // ─── 1. GLOBAL CRON (from .env) ───
        const cronExpression = config.scheduler.cron;
        console.log(`⏰ Global scheduler started with cron: ${cronExpression}`);

        this.globalTask = cron.schedule(cronExpression, async () => {
            console.log(`\n${'='.repeat(50)}`);
            console.log(`⏰ Global scheduled scrape triggered at ${new Date().toISOString()}`);
            console.log(`${'='.repeat(50)}\n`);

            try {
                const newJobs = await this.scraperManager.runAll(
                    config.scraper.defaultKeyword,
                    config.scraper.defaultLocation
                );

                if (newJobs.length > 0) {
                    await this.emailNotifier.sendDailyDigest(newJobs);
                    await this.telegramNotifier.sendJobAlerts(newJobs);
                }

                console.log(`\n✅ Global scrape complete. ${newJobs.length} new jobs.\n`);
            } catch (error) {
                console.error('❌ Global scrape failed:', error.message);
            }
        });

        // ─── 2. PER-USER SCHEDULE CHECKER (runs every minute) ───
        console.log('⏰ Per-user schedule checker started (runs every minute)');

        this.userTask = cron.schedule('* * * * *', async () => {
            try {
                await this.checkUserSchedules();
            } catch (error) {
                console.error('❌ User schedule check failed:', error.message);
            }
        });
    }

    /**
     * Check all active user schedules and run any that are due right now.
     */
    async checkUserSchedules() {
        const now = new Date();
        const currentHour = String(now.getHours()).padStart(2, '0');
        const currentMin = String(now.getMinutes()).padStart(2, '0');
        const currentTime = `${currentHour}:${currentMin}`;

        const dayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
        const currentDay = dayNames[now.getDay()];

        // Find active schedules that match the current time
        const schedules = await Schedule.findAll({
            where: { isActive: true, cronTime: currentTime },
        });

        for (const schedule of schedules) {
            // Check if today is one of the scheduled days
            const scheduledDays = schedule.cronDays.toLowerCase().split(',').map(d => d.trim());
            if (!scheduledDays.includes(currentDay)) continue;

            // Prevent re-running within the same minute
            if (schedule.lastRun) {
                const lastRunMin = new Date(schedule.lastRun);
                const diffMs = now - lastRunMin;
                if (diffMs < 60000) continue; // Already ran this minute
            }

            console.log(`\n⏰ Running scheduled scrape: "${schedule.keyword}" for ${schedule.email}`);

            try {
                let newJobs;
                if (schedule.platform && schedule.platform !== 'all') {
                    newJobs = await this.scraperManager.runSingle(
                        schedule.platform, schedule.keyword, schedule.location
                    );
                } else {
                    newJobs = await this.scraperManager.runAll(
                        schedule.keyword, schedule.location
                    );
                }

                // Send email to the user
                if (newJobs.length > 0) {
                    await this.emailNotifier.sendToUser(schedule.email, newJobs, schedule.keyword);
                }

                // Update lastRun timestamp
                await schedule.update({ lastRun: new Date() });

                console.log(`✅ Scheduled scrape for "${schedule.keyword}" complete. ${newJobs.length} new jobs → ${schedule.email}`);
            } catch (error) {
                console.error(`❌ Scheduled scrape "${schedule.keyword}" failed:`, error.message);
            }
        }
    }

    stop() {
        if (this.globalTask) {
            this.globalTask.stop();
            console.log('⏰ Global scheduler stopped');
        }
        if (this.userTask) {
            this.userTask.stop();
            console.log('⏰ User schedule checker stopped');
        }
    }
}

module.exports = Scheduler;
