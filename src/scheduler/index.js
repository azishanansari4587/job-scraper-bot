const cron = require('node-cron');
const config = require('../config/env');
const ScraperManager = require('../scrapers/ScraperManager');
const EmailNotifier = require('../notifications/emailNotifier');
const TelegramNotifier = require('../notifications/telegramNotifier');
const AutoApplier = require('../scrapers/AutoApplier');
const { analyzePendingJobs } = require('../services/jobAnalysisService');
const { evaluateProfileCompleteness } = require('../services/profileCompleteness');
const { Schedule, Job, UserProfile, Resume } = require('../models');

/**
 * Get current HH:MM and lowercase 3-letter weekday in the configured IANA timezone (default Asia/Dubai).
 */
function getZonedTimeParts(date = new Date(), tzName = config.scheduler.tzName || 'Asia/Dubai') {
    const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: tzName,
        hour12: false,
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
    });
    const parts = formatter.formatToParts(date);
    const get = (type) => parts.find((p) => p.type === type)?.value || '';
    let hour = get('hour');
    if (hour === '24') hour = '00';
    const minute = get('minute');
    const weekday = get('weekday').toLowerCase().slice(0, 3);
    return {
        currentTime: `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}`,
        currentDay: weekday,
    };
}

/**
 * Scheduler — Runs UAE/Gulf scrape -> classify -> analyze -> prepare drafts -> single digest pipeline in Asia/Dubai.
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
        this.emailNotifier.initialize();
        this.telegramNotifier.initialize();

        const tzName = config.scheduler.tzName || 'Asia/Dubai';
        const cronExpression = config.scheduler.cron;
        console.log(`⏰ Global scheduler started (${tzName}): ${cronExpression}`);

        this.globalTask = cron.schedule(
            cronExpression,
            async () => {
                console.log(`\n⏰ Global Gulf pipeline triggered (${tzName}) at ${new Date().toISOString()}`);
                try {
                    await this.runPipeline({
                        userId: config.scheduler.ownerUserId,
                        keyword: config.scraper.defaultKeyword,
                        location: config.scraper.defaultLocation,
                        platform: 'all',
                        email: config.email.to,
                    });
                } catch (error) {
                    console.error('❌ Global pipeline failed:', error.message);
                }
            },
            { timezone: tzName }
        );

        console.log(`⏰ Per-user schedule checker started (${tzName}, runs every minute)`);
        this.userTask = cron.schedule(
            '* * * * *',
            async () => {
                try {
                    await this.checkUserSchedules();
                } catch (error) {
                    console.error('❌ User schedule check failed:', error.message);
                }
            },
            { timezone: tzName }
        );
    }

    /**
     * Full daily pipeline: scrape -> dedupe/classify -> analyze -> auto-prepare drafts -> single digest.
     */
    async runPipeline({ userId, keyword, location, platform = 'all', email }) {
        let newJobs;
        if (platform && platform !== 'all') {
            newJobs = await this.scraperManager.runSingle(platform, keyword, location, userId);
        } else {
            newJobs = await this.scraperManager.runAll(keyword, location, userId);
        }

        // Analyze new/pending jobs
        await analyzePendingJobs(userId).catch((e) => console.warn('Analysis skipped:', e.message));

        // Reload saved jobs with analysis scores & scam flags
        const savedIds = newJobs.map((j) => j.id).filter(Boolean);
        const refreshedJobs = savedIds.length
            ? await Job.findAll({ where: { id: savedIds, userId } })
            : [];

        // Auto-prepare drafts for "Apply today" / high-fit jobs (only if profile passes completeness gate; never auto-sends when AUTO_SEND=false)
        const minScore = config.mailer.minScore ?? 65;
        const [profile, resumes] = await Promise.all([
            UserProfile.findOne({ where: { userId } }).catch(() => null),
            Resume.findAll({ where: { userId }, attributes: ['id', 'parsedText'] }).catch(() => []),
        ]);
        const completeness = profile ? evaluateProfileCompleteness(profile, resumes) : { completeForCv: false };

        if (profile && completeness.completeForCv) {
            const draftCandidates = refreshedJobs.filter(
                (j) => j.scamRisk !== 'high' && j.fitLevel !== 'EXPERIENCED' && (j.applyToday || (typeof j.matchScore === 'number' && j.matchScore >= minScore))
            );
            for (const job of draftCandidates.slice(0, 5)) {
                try {
                    await AutoApplier.prepareApplication(job, profile, { userId });
                } catch (err) {
                    console.warn(`⚠️ Auto-prepare draft failed for job ${job.id}: ${err.message}`);
                }
            }
        }

        const safeJobs = refreshedJobs.filter((j) => j.scamRisk !== 'high');
        const applyTodayJobs = safeJobs.filter((j) => j.applyToday);

        // One alert per run for new "Apply today" jobs + one digest email
        if (applyTodayJobs.length > 0) {
            await this.telegramNotifier.sendApplyTodayAlert(applyTodayJobs);
        }
        if (safeJobs.length > 0) {
            if (email) {
                await this.emailNotifier.sendGulfDigest(email, safeJobs, keyword);
            }
            if (applyTodayJobs.length === 0) {
                await this.telegramNotifier.sendJobAlerts(safeJobs);
            }
        }

        return { newJobs: refreshedJobs, safeCount: safeJobs.length, applyTodayCount: applyTodayJobs.length };
    }

    async checkUserSchedules(now = new Date()) {
        const tzName = config.scheduler.tzName || 'Asia/Dubai';
        const { currentTime, currentDay } = getZonedTimeParts(now, tzName);

        const schedules = await Schedule.findAll({
            where: { isActive: true, cronTime: currentTime },
        });

        for (const schedule of schedules) {
            const scheduledDays = schedule.cronDays.toLowerCase().split(',').map((d) => d.trim());
            if (!scheduledDays.includes(currentDay)) continue;

            if (schedule.lastRun) {
                const diffMs = now - new Date(schedule.lastRun);
                if (diffMs < 60000) continue;
            }

            console.log(`\n⏰ Running scheduled Gulf pipeline (${tzName}): "${schedule.keyword}" for user=${schedule.userId}`);
            try {
                const res = await this.runPipeline({
                    userId: schedule.userId,
                    keyword: schedule.keyword,
                    location: schedule.location,
                    platform: schedule.platform,
                    email: schedule.email,
                });
                await schedule.update({ lastRun: new Date() });
                console.log(`✅ Scheduled run complete (${res.safeCount} safe jobs -> ${schedule.email})`);
            } catch (error) {
                console.error(`❌ Scheduled run "${schedule.keyword}" failed:`, error.message);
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
module.exports.getZonedTimeParts = getZonedTimeParts;
