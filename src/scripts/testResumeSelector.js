const { syncDatabase, Resume } = require('../models');
const { selectBestResume } = require('../api/services/resumeSelectorService');

async function testAISelector() {
    console.log('🔄 Syncing database...');
    // Sync to ensure the 'resumes' table exists during test
    await syncDatabase();

    // 1. Wipe existing mock resumes to ensure a clean test
    await Resume.destroy({ where: {} });

    // 2. Create Mock Resumes
    console.log('📄 Creating mock static resumes in DB...');
    await Resume.create({
        filename: 'mock-frontend-resume-123.pdf',
        originalName: 'frontend_developer_resume.pdf',
        parsedText: "Experienced Frontend Developer. Skills: React, Vue, CSS, HTML, JavaScript. Built scalable user interfaces and state management systems."
    });

    await Resume.create({
        filename: 'mock-backend-resume-124.pdf',
        originalName: 'backend_engineer_resume.pdf',
        parsedText: "Senior Backend Engineer. Skills: Node.js, Express, Python, Django, SQL databases, API Design. Migrated monolith to microservices."
    });

    const mockMarketingResume = await Resume.create({
        filename: 'mock-marketing-resume-125.pdf',
        originalName: 'marketing_manager_resume.pdf',
        parsedText: "Marketing Manager. Skills: SEO, Content Strategy, Google Analytics, Social Media Campaigns. Increased organic traffic by 200%."
    });

    // 3. Test Cases
    const testCases = [
        {
            name: "Backend Developer Job",
            desc: "Looking for a strong Node.js developer to build APIs and manage our SQL databases. Must have 5 years experience.",
            expectedType: 'backend'
        },
        {
            name: "Frontend React Engineer",
            desc: "We need an expert in React.js and CSS to build our new customer-facing portal. UI/UX experience is a huge plus.",
            expectedType: 'frontend'
        },
        {
            name: "Digital Marketing Specialist",
            desc: "Drive our company's online presence. Must know SEO, Google Analytics, and content management.",
            expectedType: 'marketing' // Should pick mockMarketingResume.id
        },
        {
            name: "Unrelated Job - Nurse",
            desc: "Seeking a registered corporate nurse to handle employee health and vaccinations. Must have BSN.",
            expectedType: 'none' // Should fall back
        }
    ];

    console.log('\n🤖 ========================================= 🤖');
    console.log('🤖 STARTING OLLAMA AI SELECTION TESTS        🤖');
    console.log('🤖 ========================================= 🤖\n');

    let passed = 0;

    for (const test of testCases) {
        console.log(`\n▶️ TEST CASE: ${test.name}`);
        console.log(`   Job Description: "${test.desc.substring(0, 100)}..."`);

        const result = await selectBestResume(test.desc);

        if (result.selectedResumeId) {
            const chosen = await Resume.findByPk(result.selectedResumeId);
            console.log(`   ✅ AI Selected: [ID ${chosen.id}] ${chosen.originalName}`);
            console.log(`   > Reason Provided: ${result.reason}`);

            // Basic verification logic for the test output
            if (chosen.originalName.includes(test.expectedType)) {
                console.log(`   🟢 PASS - Correctly matched category.`);
                passed++;
            } else {
                console.log(`   🔴 FAIL - Expected ${test.expectedType}, got ${chosen.originalName}`);
            }

        } else {
            console.log(`   ⚠️ AI Selected: NONE (Fallback to dynamic)`);
            console.log(`   > Reason Provided: ${result.reason}`);
            if (test.expectedType === 'none') {
                console.log(`   🟢 PASS - Correctly fell back for unrelated job.`);
                passed++;
            } else {
                console.log(`   🔴 FAIL - Expected a match, but got fallback.`);
            }
        }
    }

    console.log(`\n🎯 Test Run Complete: ${passed}/${testCases.length} Passed`);
    process.exit(0);
}

testAISelector().catch(err => {
    console.error('Test Failed Exception:', err);
    process.exit(1);
});
