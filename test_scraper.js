const CustomScraper = require('./src/scrapers/CustomScraper');
const { syncDatabase } = require('./src/models');

async function test() {
    await syncDatabase();
    const scraper = new CustomScraper();
    console.log('Testing custom scraper on cutshort...');
    const jobs = await scraper.scrapeUrl('https://cutshort.io/');
    console.log('Result:', jobs);
    process.exit(0);
}

test();
