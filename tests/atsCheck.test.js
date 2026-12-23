const test = require('node:test');
const assert = require('node:assert/strict');

test('ATS check scores a complete resume 100 and tells an empty one what to add', async () => {
    const { atsCheck } = await import('../dashboard/src/utils/atsCheck.js');
    const full = atsCheck({
        email: 'a@b.com', phone: '+971 50 000 0000', title: 'Warehouse Assistant',
        summary: 'Hardworking warehouse assistant with two years of picking, packing and stock counting experience looking for a stable role in Dubai.',
        skills: 'Picking, Packing, Forklift, Stock count, Inventory, Teamwork',
        experience: 'Warehouse Helper at ABC Trading (2022-2024) - picked and packed orders daily',
        education: '',
    });
    assert.equal(full.score, 100);

    const empty = atsCheck({});
    assert.equal(empty.score, 0);
    assert.equal(empty.checks.every((c) => c.tip.length > 10), true);
    assert.equal(atsCheck({ education: 'High school 2019' }).checks.find((c) => c.id === 'work').ok, true); // fresher with education only
});
