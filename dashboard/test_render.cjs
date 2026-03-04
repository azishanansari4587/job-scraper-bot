const { chromium } = require('playwright-extra');

async function test() {
    const browser = await chromium.launch();
    const page = await browser.newPage();

    page.on('console', msg => {
        if (msg.type() === 'error') {
            console.log('BROWSER_ERROR:', msg.text());
        } else {
            console.log('BROWSER_LOG:', msg.text());
        }
    });

    page.on('pageerror', err => {
        console.log('PAGE_CRASH:', err.message);
    });

    console.log('Navigating to http://localhost:5174/ ...');
    try {
        await page.goto('http://localhost:5174/', { waitUntil: 'networkidle', timeout: 10000 });
        console.log('Navigation complete. Waiting for React to render...');
        await page.waitForTimeout(3000);
        const title = await page.title();
        const bodyText = await page.evaluate(() => document.body.innerText);
        console.log('Title:', title);
        console.log('Body length:', bodyText.length);
        if (bodyText.length < 50) {
            console.log('Body HTML:\n', await page.evaluate(() => document.body.innerHTML));
        }
    } catch (e) {
        console.log('Navigation failed:', e.message);
    }
    await browser.close();
}
test();
