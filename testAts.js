const { analyzeResume } = require('./src/api/services/atsAnalyzerService');
const fs = require('fs');
const path = require('path');

async function run() {
    const uploadDir = path.join(__dirname, 'data/uploads');
    const files = fs.readdirSync(uploadDir);
    const pdfFiles = files.filter(f => f.endsWith('.pdf'));

    if (pdfFiles.length === 0) {
        console.error('No PDFs found to test with.');
        return;
    }

    const { Resume } = require('./src/models');

    const resumes = await Resume.findAll();
    if (resumes.length === 0) return console.log("No resumes in DB.");

    const text = resumes[0].parsedText;

    console.log("Testing ATS Analyzer...");
    const result = await analyzeResume(text);
    console.log("Result:", JSON.stringify(result, null, 2));
}

run();
