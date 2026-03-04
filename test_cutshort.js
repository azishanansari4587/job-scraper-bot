const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth')();
chromium.use(stealth);

async function run() {
    console.log('Launching browser...');
    const browser = await chromium.launch({ headless: true });
    try {
        const page = await browser.newPage();
        await page.setViewportSize({ width: 1366, height: 768 });
        console.log('Going to cutshort.io...');
        await page.goto('https://cutshort.io/', { waitUntil: 'domcontentloaded' });
        console.log('Waiting 3 seconds...');
        await page.waitForTimeout(3000);
        console.log('Taking screenshot...');
        await page.screenshot({ path: 'cutshort-debug.png' });
        console.log('Done!');
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await browser.close();
    }
}

run();
