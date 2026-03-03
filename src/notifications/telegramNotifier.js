const TelegramBot = require('node-telegram-bot-api');
const config = require('../config/env');

/**
 * Telegram Notifier — Pushes job alerts to a Telegram chat/channel.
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

    /**
     * Send job alerts to Telegram.
     * @param {Array} jobs - Array of Job model instances
     */
    async sendJobAlerts(jobs) {
        if (!this.enabled || !this.bot) {
            console.log('📱 Telegram skipped (not configured)');
            return;
        }

        if (!jobs || jobs.length === 0) {
            console.log('📱 No new jobs to send via Telegram');
            return;
        }

        // Send summary header
        const header = `🤖 *Job Scraper Bot — New Jobs Found!*\n📅 ${new Date().toLocaleDateString('en-IN')}\n📊 *${jobs.length}* new jobs scraped\n${'─'.repeat(30)}`;

        try {
            await this.bot.sendMessage(config.telegram.chatId, header, { parse_mode: 'Markdown' });

            // Send jobs in batches of 5
            const batchSize = 5;
            const batches = [];
            for (let i = 0; i < Math.min(jobs.length, 25); i += batchSize) {
                batches.push(jobs.slice(i, i + batchSize));
            }

            for (const batch of batches) {
                let message = '';
                batch.forEach((job, idx) => {
                    const salaryInfo = job.salary ? `💰 ${job.salary}` : '';
                    const expInfo = job.experienceLevel ? `📋 ${job.experienceLevel}` : '';

                    message += `\n🔹 *${job.title}*\n`;
                    message += `🏢 ${job.company || 'Unknown'}\n`;
                    message += `📍 ${job.location || 'Remote'}\n`;
                    if (salaryInfo) message += `${salaryInfo}\n`;
                    if (expInfo) message += `${expInfo}\n`;
                    message += `🏷️ _${job.platform}_\n`;
                    message += `🔗 [Apply Here](${job.jobLink})\n`;
                    message += `${'─'.repeat(25)}\n`;
                });

                await this.bot.sendMessage(config.telegram.chatId, message, {
                    parse_mode: 'Markdown',
                    disable_web_page_preview: true,
                });

                // Small delay between batches to avoid rate limiting
                await new Promise((r) => setTimeout(r, 500));
            }

            if (jobs.length > 25) {
                await this.bot.sendMessage(
                    config.telegram.chatId,
                    `\n📌 _Showing top 25 of ${jobs.length} jobs. Check the dashboard for all results._`,
                    { parse_mode: 'Markdown' }
                );
            }

            console.log(`📱 Telegram: Sent ${Math.min(jobs.length, 25)} job alerts`);
        } catch (error) {
            console.error('📱 Telegram send error:', error.message);
        }
    }
}

module.exports = TelegramNotifier;
