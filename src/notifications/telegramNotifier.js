const TelegramBot = require('node-telegram-bot-api');
const config = require('../config/env');

/**
 * Telegram Notifier — Pushes job alerts and single-run "Apply today" alerts.
 */
class TelegramNotifier {
    constructor() {
        this.bot = null;
        this.enabled = !!(config.telegram.botToken && config.telegram.chatId);
    }

    initialize() {
        if (!this.enabled) {
            console.log('📱 Telegram notifications disabled (no bot token in .env)');
            return;
        }

        this.bot = new TelegramBot(config.telegram.botToken, { polling: false });
        console.log('📱 Telegram notifier initialized');
    }

    buildApplyTodayMessage(applyTodayJobs = []) {
        const lines = [
            `🔥 *Apply Today — ${applyTodayJobs.length} Fresh UAE Match(es) (<=48h, 65%+)*`,
            '',
        ];
        for (const job of applyTodayJobs.slice(0, 10)) {
            const loc = job.emirate || job.city || job.location || 'UAE';
            const score = typeof job.matchScore === 'number' ? `${job.matchScore}%` : '—';
            const flags = [job.fitLevel, job.walkIn ? 'WALK-IN' : null, job.contactEmail ? 'EMAIL' : 'PORTAL']
                .filter(Boolean)
                .join(' · ');
            lines.push(`• *${job.title}* (${job.company || 'Unknown'}) — ${loc} | ${score} | ${flags}`);
            lines.push(`  ${job.jobLink}`);
        }
        return lines.join('\n');
    }

    async sendApplyTodayAlert(applyTodayJobs = [], options = {}) {
        const safeJobs = (applyTodayJobs || []).filter((j) => j.scamRisk !== 'high' && j.applyToday);
        if (safeJobs.length === 0) return { sent: false, reason: 'no_apply_today_jobs' };

        const message = this.buildApplyTodayMessage(safeJobs);
        const dryRun = options.dryRun !== undefined ? options.dryRun : config.mailer.dryRun;

        if (dryRun) {
            console.log(`🧪 [DRY_RUN] Would send single Telegram Apply Today alert (${safeJobs.length} jobs):\n${message}`);
            return { sent: false, dryRun: true, count: safeJobs.length, message };
        }

        if (!this.enabled || !this.bot) {
            return { sent: false, reason: 'telegram_not_configured' };
        }

        try {
            await this.bot.sendMessage(config.telegram.chatId, message, {
                parse_mode: 'Markdown',
                disable_web_page_preview: true,
            });
            return { sent: true, count: safeJobs.length };
        } catch (error) {
            console.error('📱 Telegram Apply Today alert error:', error.message);
            return { sent: false, error: error.message };
        }
    }

    async sendJobAlerts(jobs) {
        if (!this.enabled || !this.bot) {
            console.log('📱 Telegram skipped (not configured)');
            return;
        }
        const safeJobs = (jobs || []).filter((j) => j.scamRisk !== 'high');
        if (safeJobs.length === 0) {
            console.log('📱 No safe jobs to send via Telegram');
            return;
        }

        const header = `🤖 *UAE Job Hunter — New Jobs Found!*\n📅 ${new Date().toLocaleDateString('en-AE', { timeZone: config.scheduler.tzName })}\n📊 *${safeJobs.length}* safe jobs scraped\n${'─'.repeat(30)}`;

        try {
            await this.bot.sendMessage(config.telegram.chatId, header, { parse_mode: 'Markdown' });
            const batchSize = 5;
            for (let i = 0; i < Math.min(safeJobs.length, 20); i += batchSize) {
                const batch = safeJobs.slice(i, i + batchSize);
                let message = '';
                batch.forEach((job) => {
                    const salary = job.salaryRange || job.salary;
                    message += `\n🔹 *${job.title}*\n`;
                    message += `🏢 ${job.company || 'Unknown'} (${job.fitLevel || 'JUNIOR'})\n`;
                    message += `📍 ${job.emirate || job.location || 'UAE'}\n`;
                    if (salary) message += `💰 ${salary}\n`;
                    message += `🏷️ _${job.platform}_\n`;
                    message += `🔗 [View](${job.jobLink})\n`;
                    message += `${'─'.repeat(25)}\n`;
                });
                await this.bot.sendMessage(config.telegram.chatId, message, {
                    parse_mode: 'Markdown',
                    disable_web_page_preview: true,
                });
                await new Promise((r) => setTimeout(r, 500));
            }
        } catch (error) {
            console.error('📱 Telegram send error:', error.message);
        }
    }
}

module.exports = TelegramNotifier;
