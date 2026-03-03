const mysql = require('mysql2/promise');
const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth')();
const fs = require('fs');

chromium.use(stealth);

// ---------------- DATABASE CONFIG ----------------
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '', 
    database: 'job_bot_db' 
};

// ---------------- SAVE TO DB FUNCTION ----------------
async function saveToDB(jobs) {
    if (!jobs || jobs.length === 0) return;

    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        
        for (const job of jobs) {
            // Hum job.source use karenge taaki DB mein sahi platform (Indeed/LinkedIn) save ho
            const query = `
                INSERT IGNORE INTO jobs (title, company, location, job_link, platform) 
                VALUES (?, ?, ?, ?, ?)
            `;
            await connection.execute(query, [job.title, job.company, job.location, job.link, job.source]);
        }
    } catch (err) {
        console.error("Database Error:", err.message);
    } finally {
        if (connection) await connection.end();
    }
}

// ---------------- LINKEDIN SCRAPER ----------------
async function scrapeLinkedIn(page, keyword, location) {
    // console.log(`Searching LinkedIn for ${keyword}...`);
    const url = `https://www.linkedin.com/jobs/search?keywords=${encodeURIComponent(keyword)}&location=${encodeURIComponent(location)}`;
    
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000); 

    return await page.evaluate(() => {
        const results = [];
        document.querySelectorAll('.base-card').forEach(card => {
            const title = card.querySelector('.base-search-card__title')?.innerText.trim();
            const company = card.querySelector('.base-search-card__subtitle')?.innerText.trim();
            const link = card.querySelector('a.base-card__full-link')?.href;
            const loc = card.querySelector('.job-search-card__location')?.innerText.trim();

            if (title && link) {
                results.push({ 
                    title, 
                    company, 
                    link, 
                    location: loc || 'Remote', 
                    source: 'LinkedIn' 
                });
            }
        });
        return results;
    });
}

// ---------------- INDEED SCRAPER ----------------
async function scrapeIndeed(page, keyword, location) {
    // console.log(`Searching Indeed for ${keyword}...`);
    const url = `https://in.indeed.com/jobs?q=${encodeURIComponent(keyword)}&l=${encodeURIComponent(location)}`;
    
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(5000); // Indeed needs more time

    return await page.evaluate(() => {
        const results = [];
        const cards = document.querySelectorAll('.job_seen_beacon');
        
        cards.forEach(card => {
            const title = card.querySelector('h2.jobTitle span')?.innerText.trim();
            const company = card.querySelector('[data-testid="company-name"]')?.innerText.trim();
            const loc = card.querySelector('[data-testid="text-location"]')?.innerText.trim();
            const linkElement = card.querySelector('a.jcs-JobTitle');
            const relativeLink = linkElement?.getAttribute('href');
            
            if (title && relativeLink) {
                results.push({
                    title,
                    company,
                    location: loc || 'Remote',
                    link: 'https://in.indeed.com' + relativeLink,
                    source: 'Indeed'
                });
            }
        });
        return results;
    });
}

// ---------------- MAIN CONTROLLER ----------------
async function main() {
    // Arguments: 0=node, 1=file, 2=keyword, 3=location, 4=platform
    const keyword = process.argv[2] || 'Node.js';
    const location = process.argv[3] || 'Remote';
    const platform = process.argv[4] || 'linkedin'; 

    const browser = await chromium.launch({ headless: false });
    const page = await browser.newPage();
    let jobs = [];
    let errorMsg = null;

    try {
        if (platform.toLowerCase().includes('indeed')) {
            jobs = await scrapeIndeed(page, keyword, location);
        } else {
            jobs = await scrapeLinkedIn(page, keyword, location);
        }

        // Save Data
        if (jobs.length > 0) {
            fs.writeFileSync('jobs_data.json', JSON.stringify(jobs, null, 2));
            await saveToDB(jobs);
        }

        // Final Output for OpenClaw
        console.log(JSON.stringify({
            status: "success",
            platform: platform,
            message: `Found ${jobs.length} jobs on ${platform}. Saved to DB.`,
            top_results: jobs.slice(0, 3)
        }));

    } catch (error) {
        console.log(JSON.stringify({
            status: "error",
            message: error.message
        }));
    } finally {
        await browser.close();
    }
}

main();