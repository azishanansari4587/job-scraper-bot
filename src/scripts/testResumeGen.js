const { sequelize, UserProfile, Job } = require('../models');
const { generateResumeForJob } = require('../api/services/resumeService');
const AutoApplier = require('../scrapers/AutoApplier');

async function testResumeGenAndApply() {
    try {
        console.log('🔄 Syncing database...');
        await sequelize.authenticate();
        await sequelize.sync({ alter: true });

        console.log('📝 Creating test UserProfile...');
        let profile = await UserProfile.findOne();
        if (!profile) {
            profile = await UserProfile.create({
                name: 'Jane Doe',
                email: 'jane.doe@example.com',
                phone: '+1 555 123 4567',
                location: 'San Francisco, CA',
                title: 'Senior Software Engineer',
                skills: 'JavaScript, Node.js, React, Playwright, SQL, Docker',
                experience: 'Software Engineer at TechCorp\nBuilt scalable Node.js microservices.\nOptimized React frontend performance.',
                education: 'B.S. Computer Science, University of Technology'
            });
        }

        console.log('💼 Creating test Job...');
        let job = await Job.findOne({ where: { title: 'Test Senior Developer Role' } });
        if (!job) {
            job = await Job.create({
                title: 'Test Senior Developer Role',
                company: 'MockCompany Inc.',
                location: 'Remote',
                platform: 'Indeed',
                jobLink: 'https://example.com/job/123',
                description: 'We are looking for a Senior Developer with 5+ years of experience in Node.js and React. You should be comfortable with building scalable systems and testing with Playwright.',
                status: 'new'
            });
        }

        console.log('\n📄 Testing Resume Generation...');
        const resumePath = await generateResumeForJob(profile, job);
        console.log('   ✅ Resume generated at:', resumePath);

        console.log('\n🚀 Testing Auto Apply Flow (Simulated)...');
        const applyResult = await AutoApplier.apply(job, profile);
        console.log('   ✅ Auto Apply Result:', applyResult);

        console.log('\n🏁 Tests Completed Successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Test failed:', error);
        process.exit(1);
    }
}

testResumeGenAndApply();
