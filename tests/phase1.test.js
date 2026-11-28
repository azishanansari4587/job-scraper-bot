const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const config = require('../src/config/env');
const { generateJSON, generateText, stripMarkdownFences } = require('../src/services/llm');
const { runMigrations, splitSqlStatements } = require('../src/migrations/runner');
const EmailNotifier = require('../src/notifications/emailNotifier');
const jobRoutes = require('../src/api/routes/jobRoutes');

test('env.js has no hardcoded DB password or Ollama API key', () => {
    const envSource = fs.readFileSync(path.join(__dirname, '../src/config/env.js'), 'utf8');
    assert.equal(envSource.includes('Zis4587860@'), false);
    assert.equal(envSource.includes('bc0dc0b473534b5dae739351ef74e1bc'), false);

    const missing = config.getMissingEnvVars({});
    assert.deepEqual(missing, ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'CLERK_SECRET_KEY', 'GEMINI_API_KEY']);

    assert.throws(
        () => config.assertRequiredEnv({}, {}),
        /Missing required environment variables:.*DB_HOST.*CLERK_SECRET_KEY/
    );
});

test('llm.js strips markdown fences and retries once on invalid JSON', async () => {
    assert.equal(stripMarkdownFences('```json\n{"ok":true}\n```'), '{"ok":true}');

    let calls = 0;
    const result = await generateJSON('return json', null, {
        customCaller: async () => {
            calls += 1;
            if (calls === 1) return 'not valid json';
            return '```json\n{"score":88,"ok":true}\n```';
        },
    });
    assert.equal(calls, 2);
    assert.deepEqual(result, { score: 88, ok: true });

    let failCalls = 0;
    await assert.rejects(
        () => generateJSON('return json', null, {
            customCaller: async () => {
                failCalls += 1;
                return 'still invalid';
            },
        }),
        /LLM returned invalid JSON after retry/
    );
    assert.equal(failCalls, 2);

    const plain = await generateText('hello', {
        customCaller: async () => '```\nHello World\n```',
    });
    assert.equal(plain, 'Hello World');
});

test('migration runner splits SQL, executes pending migrations once, and tolerates duplicate column errno 1060', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mig-test-'));
    try {
        fs.writeFileSync(
            path.join(tmpDir, '001_first.sql'),
            '-- comment\nALTER TABLE scraper_runs ADD COLUMN user_id VARCHAR(255) NULL;\nCREATE INDEX idx_sr_user ON scraper_runs(user_id);'
        );
        fs.writeFileSync(
            path.join(tmpDir, '002_second.sql'),
            'ALTER TABLE jobs ADD COLUMN country VARCHAR(100) NULL;'
        );

        const appliedSet = new Set();
        const executedSql = [];
        const mockSequelize = {
            async query(sql, opts) {
                if (sql.includes('SELECT filename FROM schema_migrations')) {
                    return [[...appliedSet].map((filename) => ({ filename }))];
                }
                if (sql.includes('INSERT INTO schema_migrations')) {
                    appliedSet.add(opts.replacements[0]);
                    return [{}];
                }
                if (sql.includes('ADD COLUMN user_id')) {
                    const err = new Error('Duplicate column name');
                    err.original = { errno: 1060 };
                    throw err;
                }
                executedSql.push(sql);
                return [{}];
            },
        };

        const stmts = splitSqlStatements('-- header\nSELECT 1;\n\nSELECT 2;');
        assert.deepEqual(stmts, ['SELECT 1', 'SELECT 2']);

        const firstRun = await runMigrations(mockSequelize, tmpDir);
        assert.deepEqual(firstRun, ['001_first.sql', '002_second.sql']);
        assert.equal(executedSql.some((s) => s.includes('ADD COLUMN country')), true);

        const secondRun = await runMigrations(mockSequelize, tmpDir);
        assert.deepEqual(secondRun, []);
    } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
    }
});

test('emailNotifier renders salaryRange and escapes HTML', () => {
    const notifier = new EmailNotifier();
    const html = notifier.buildEmailHTML([
        {
            title: 'Node.js <script>alert(1)</script> Dev',
            company: 'Acme & Co',
            location: 'Dubai, UAE',
            salaryRange: '18,000 AED/mo',
            platform: 'Bayt',
            jobLink: 'https://example.com/job/1',
        },
    ]);
    assert.equal(html.includes('18,000 AED/mo'), true);
    assert.equal(html.includes('<script>'), false);
    assert.equal(html.includes('&lt;script&gt;'), true);
});

test('jobRoutes registers GET /suggestions before GET /:id', () => {
    const getPaths = jobRoutes.stack
        .filter((layer) => layer.route && layer.route.methods.get)
        .map((layer) => layer.route.path);

    const suggestionsIdx = getPaths.indexOf('/suggestions');
    const idIdx = getPaths.indexOf('/:id');
    assert.notEqual(suggestionsIdx, -1);
    assert.notEqual(idIdx, -1);
    assert.equal(suggestionsIdx < idIdx, true);
});
