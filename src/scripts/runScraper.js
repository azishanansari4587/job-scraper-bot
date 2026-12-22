/**
 * Standalone scraper script — Run from CLI.
 * Usage: node src/scripts/runScraper.js [keyword] [location] [platform]
 * 
 * Examples:
 *   node src/scripts/runScraper.js "React Developer" "Mumbai"
 *   node src/scripts/runScraper.js "Node.js" "Remote" "indeed"
 *   node src/scripts/runScraper.js  (uses defaults from .env)
 *   node src/scripts/runScraper.js pack:WAREHOUSE "Dubai, UAE"   (every term of one group: IT, NON_IT, WAREHOUSE, DATA_ENTRY, ECOM_OPS)
 *   node src/scripts/runScraper.js pack:ALL "Dubai, UAE"         (all groups)
 */
const { syncDatabase } = require('../models');
const ScraperManager = require('../scrapers/ScraperManager');
const config = require('../config/env');

async function run() {
    config.assertRequiredEnv({ requireClerk: false, requireLlm: false });
    const keyword = process.argv[2] || config.scraper.defaultKeyword;
    const location = process.argv[3] || config.scraper.defaultLocation;
    const platform = process.argv[4] || null;
    const userId = process.argv[5] || config.scheduler.ownerUserId;

    console.log(`\n🔧 Manual scrape: keyword="${keyword}", location="${location}", platform="${platform || 'all'}", userId="${userId}"\n`);

    await syncDatabase();

    const manager = new ScraperManager();
    const terms = require('../config/searchTerms');
    const pack = keyword.startsWith('pack:') ? keyword.slice(5).toUpperCase() : null;
    const keywords = !pack ? [keyword]
        : pack === 'ALL' ? [...new Set([...terms.IT, ...terms.NON_IT])]
        : terms[pack] || (() => { throw new Error(`Unknown pack "${pack}"`); })();

    const jobs = [];
    for (const kw of keywords) {
        jobs.push(...(platform
            ? await manager.runSingle(platform, kw, location, userId)
            : await manager.runAll(kw, location, userId)));
    }

    console.log(`\n✅ Done! ${jobs.length} new jobs saved to database.\n`);
    process.exit(0);
}

run().catch((err) => {
    console.error('Error:', err);
    process.exit(1);
});
