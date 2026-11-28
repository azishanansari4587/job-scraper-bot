const fs = require('fs');
const path = require('path');

const DEFAULT_MIGRATIONS_DIR = __dirname;

/**
 * Split a SQL file into individual semicolon-terminated statements,
 * ignoring line comments (-- ...) and blank statements.
 */
function splitSqlStatements(sql) {
    const cleaned = sql
        .split(/\r?\n/)
        .filter((line) => !line.trim().startsWith('--'))
        .join('\n');

    return cleaned
        .split(';')
        .map((stmt) => stmt.trim())
        .filter(Boolean);
}

/**
 * Ensure schema_migrations tracking table exists and run any pending *.sql migrations in order.
 * Idempotent: tolerates duplicate column (1060) / duplicate index (1061) when sync() already created columns.
 */
async function runMigrations(sequelize, migrationsDir = DEFAULT_MIGRATIONS_DIR) {
    await sequelize.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
            id INT AUTO_INCREMENT PRIMARY KEY,
            filename VARCHAR(255) NOT NULL UNIQUE,
            applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    `);

    const [rows] = await sequelize.query('SELECT filename FROM schema_migrations');
    const applied = new Set(rows.map((r) => r.filename));

    const files = fs
        .readdirSync(migrationsDir)
        .filter((f) => f.endsWith('.sql'))
        .sort();

    const executed = [];

    for (const file of files) {
        if (applied.has(file)) {
            continue;
        }

        const sqlPath = path.join(migrationsDir, file);
        const sql = fs.readFileSync(sqlPath, 'utf8');
        const statements = splitSqlStatements(sql);

        for (const stmt of statements) {
            try {
                await sequelize.query(stmt);
            } catch (err) {
                const errno = err?.original?.errno || err?.parent?.errno;
                // 1060 = ER_DUP_FIELDNAME, 1061 = ER_DUP_KEYNAME
                if (errno === 1060 || errno === 1061) {
                    continue;
                }
                throw new Error(`Migration ${file} failed on statement "${stmt.slice(0, 80)}...": ${err.message}`);
            }
        }

        await sequelize.query('INSERT INTO schema_migrations (filename) VALUES (?)', {
            replacements: [file],
        });
        executed.push(file);
        console.log(`✅ Applied migration: ${file}`);
    }

    return executed;
}

module.exports = {
    runMigrations,
    splitSqlStatements,
};
