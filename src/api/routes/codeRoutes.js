const express = require('express');
const router = express.Router();
const fs = require('fs').promises;
const os = require('os');
const path = require('path');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

router.post('/run', async (req, res) => {
    const { language = 'javascript', code } = req.body;
    if (!code) return res.status(400).json({ success: false, error: 'No code provided' });

    let fileExt;
    let runCommand;

    if (language === 'javascript') {
        fileExt = '.js';
        runCommand = 'node';
    } else if (language === 'python') {
        fileExt = '.py';
        runCommand = 'python';
    } else if (language === 'cpp') {
        fileExt = '.cpp';
        // For C++, compile to a temp executable then run
        // We will define runCommand later with a dynamic path
    } else if (language === 'java') {
        fileExt = '.java';
        // Java 11+ supports running single source files securely
        runCommand = 'java';
    } else if (language === 'sql') {
        fileExt = '.sql';
        // Run SQL commands in an in-memory SQLite database
        runCommand = 'sqlite3 :memory: ".read';
    } else {
        return res.status(400).json({ success: false, error: 'Unsupported language' });
    }

    try {
        // For Java we should name the file Main.java strictly if they use 'public class Main'
        // To be safe and isolated, we create a temporary directory for the execution
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'code_'));
        const fileName = language === 'java' ? 'Main.java' : `index${fileExt}`;
        const tempFilePath = path.join(tempDir, fileName);

        await fs.writeFile(tempFilePath, code);

        // Determine specific execution command based on language
        let executeCommand = '';
        if (language === 'cpp') {
            const outPath = path.join(tempDir, 'a.exe');
            // Compile then run
            executeCommand = `g++ "${tempFilePath}" -o "${outPath}" && "${outPath}"`;
        } else if (language === 'sql') {
            // Read file into an in-memory SQLite db
            executeCommand = `sqlite3 :memory: ".read '${tempFilePath.replace(/\\/g, '/')}'"`;
        } else {
            // node, python, java
            executeCommand = `${runCommand} "${tempFilePath}"`;
        }

        // Execute with a 7 second timeout to prevent infinite loops (compilation takes time)
        try {
            const { stdout, stderr } = await execPromise(executeCommand, { timeout: 7000 });
            await fs.rm(tempDir, { recursive: true, force: true }).catch(() => { }); // cleanup
            res.json({ success: true, stdout, stderr });
        } catch (execError) {
            await fs.rm(tempDir, { recursive: true, force: true }).catch(() => { }); // cleanup
            res.json({
                success: true,
                stdout: execError.stdout || '',
                stderr: execError.stderr || execError.message
            });
        }
    } catch (err) {
        console.error('Execution error:', err);
        res.status(500).json({ success: false, error: 'Failed to execute code' });
    }
});

module.exports = router;
