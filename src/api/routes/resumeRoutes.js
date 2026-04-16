const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const fs = require('fs');
const path = require('path');
const { Resume } = require('../../models');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../../../data/uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer config for PDF uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + '.pdf');
    }
});
const upload = multer({
    storage: storage, fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Only PDFs are allowed.'));
        }
    }
});


// Serve static uploaded files
router.use('/view', express.static(uploadDir));

// GET all uploaded resumes
router.get('/', async (req, res) => {
    try {
        const resumes = await Resume.findAll({
            where: { userId: req.user.id },
            order: [['createdAt', 'DESC']],
            attributes: ['id', 'filename', 'originalName', 'createdAt'] // Exclude large parsedText
        });
        res.json({ success: true, count: resumes.length, data: resumes });
    } catch (error) {
        console.error('Error fetching resumes:', error);
        res.status(500).json({ success: false, message: 'Server error fetching resumes' });
    }
});

// POST upload a new resume
router.post('/upload', upload.single('resume'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No PDF provided.' });
        }

        const dataBuffer = fs.readFileSync(req.file.path);

        let extractedText = '';
        try {
            const data = await pdfParse(dataBuffer);
            extractedText = data.text;
        } catch (parseError) {
            console.error('Error parsing PDF text:', parseError);
            return res.status(500).json({ success: false, message: 'Could not extract text from PDF.', error: parseError.message, stack: parseError.stack });
        }

        const newResume = await Resume.create({
            userId: req.user.id,
            filename: req.file.filename,
            originalName: req.file.originalname,
            parsedText: extractedText
        });

        res.status(201).json({
            success: true,
            message: 'Resume uploaded successfully.',
            data: {
                id: newResume.id,
                filename: newResume.filename,
                originalName: newResume.originalName
            }
        });
    } catch (error) {
        console.error('Error uploading resume:', error);
        res.status(500).json({ success: false, message: 'Server error uploading resume.', error: error.message, stack: error.stack });
    }
});

// DELETE a resume
router.delete('/:id', async (req, res) => {
    try {
        const resumeId = req.params.id;
        const resume = await Resume.findOne({ where: { id: resumeId, userId: req.user.id } });

        if (!resume) {
            return res.status(404).json({ success: false, message: 'Resume not found.' });
        }

        const filePath = path.join(uploadDir, resume.filename);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath); // Delete local file
        }

        await resume.destroy(); // Delete DB record

        res.json({ success: true, message: 'Resume deleted successfully.' });
    } catch (error) {
        console.error('Error deleting resume:', error);
        res.status(500).json({ success: false, message: 'Server error deleting resume' });
    }
});

// GET a single resume's details including parsed text (for editing)
router.get('/:id', async (req, res) => {
    try {
        const resumeId = req.params.id;
        const resume = await Resume.findOne({ where: { id: resumeId, userId: req.user.id } });

        if (!resume) {
            return res.status(404).json({ success: false, message: 'Resume not found.' });
        }

        res.json({ success: true, data: resume });
    } catch (error) {
        console.error('Error fetching single resume:', error);
        res.status(500).json({ success: false, message: 'Server error fetching resume details.' });
    }
});

// PUT update a resume's parsed text (after manual editing)
router.put('/:id', async (req, res) => {
    try {
        const resumeId = req.params.id;
        const { parsedText } = req.body;

        const resume = await Resume.findOne({ where: { id: resumeId, userId: req.user.id } });

        if (!resume) {
            return res.status(404).json({ success: false, message: 'Resume not found.' });
        }

        resume.parsedText = parsedText;
        await resume.save();

        res.json({ success: true, message: 'Resume text updated successfully.' });
    } catch (error) {
        console.error('Error updating resume text:', error);
        res.status(500).json({ success: false, message: 'Server error updating resume text.' });
    }
});

// POST analyze a resume via ATS Service
router.post('/:id/analyze', async (req, res) => {
    try {
        const resumeId = req.params.id;
        const resume = await Resume.findOne({ where: { id: resumeId, userId: req.user.id } });

        if (!resume) {
            return res.status(404).json({ success: false, message: 'Resume not found.' });
        }

        const atsAnalyzerService = require('../services/atsAnalyzerService');
        const analysis = await atsAnalyzerService.analyzeResume(resume.parsedText);

        res.json({ success: true, data: analysis });
    } catch (error) {
        console.error('Error analyzing resume:', error);
        res.status(500).json({ success: false, message: 'Server error during ATS analysis.' });
    }
});

module.exports = router;
