const config = require('./config/env');
const { syncDatabase } = require('./models');
const { startServer } = require('./api/server');
const Scheduler = require('./scheduler');

/**
 * Main Entry Point
 * 1. Validates required environment variables
 * 2. Syncs database models and applies pending SQL migrations
 * 3. Starts Express API server
 * 4. Starts the cron scheduler
 */
async function main() {
    try {
        config.assertRequiredEnv();

        console.log('');
        console.log('╔══════════════════════════════════════════╗');
        console.log('║       🤖 Job Scraper Bot v2.0            ║');
        console.log('╚══════════════════════════════════════════╝');
        console.log('');

        // 1. Sync database
        await syncDatabase();

        // 2. Start API server
        startServer();

        // 3. Start scheduler
        const scheduler = new Scheduler();
        scheduler.start();

        console.log('\n🎯 Bot is running! Press Ctrl+C to stop.\n');

        // Graceful shutdown
        process.on('SIGINT', () => {
            console.log('\n🛑 Shutting down...');
            scheduler.stop();
            process.exit(0);
        });

        process.on('SIGTERM', () => {
            console.log('\n🛑 Shutting down...');
            scheduler.stop();
            process.exit(0);
        });
    } catch (error) {
        const detail = error.message || error.original?.code || error.parent?.code || error.name || String(error);
        console.error('❌ Failed to start:', detail);
        process.exit(1);
    }
}

main();
