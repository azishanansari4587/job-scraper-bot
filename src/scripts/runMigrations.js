const config = require('../config/env');
const { sequelize } = require('../models');
const { runMigrations } = require('../migrations/runner');

async function main() {
    config.assertRequiredEnv({ requireClerk: false, requireLlm: false });
    await sequelize.authenticate();
    await sequelize.sync();
    const applied = await runMigrations(sequelize);
    console.log(`🏁 Migrations complete (${applied.length} newly applied).`);
    process.exit(0);
}

main().catch((err) => {
    const detail = err.message || err.original?.code || err.parent?.code || err.name || String(err);
    console.error('❌ Migration failed:', detail);
    process.exit(1);
});
