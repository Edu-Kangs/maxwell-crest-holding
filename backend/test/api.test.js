const test = require('node:test');
const assert = require('node:assert');
const app = require('../src/server');

let server, base;
test.before(() => new Promise(r => { server = app.listen(0, () => { base = `http://127.0.0.1:${server.address().port}`; r(); }); }));
test.after(() => server.close());

test('lists 18 services with fees from 500 to 2500', async () => {
  const s = await (await fetch(base + '/api/services')).json();
  assert.strictEqual(s.length, 18);
  assert.strictEqual(Math.min(...s.map(x => x.feeUSD)), 500);
  assert.strictEqual(Math.max(...s.map(x => x.feeUSD)), 2500);
});

test('rejects an enquiry without email', async () => {
  const r = await fetch(base + '/api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'A', agree: true }) });
  assert.strictEqual(r.status, 400);
});

test('accepts a valid enquiry', async () => {
  const r = await fetch(base + '/api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test User', email: 'test@example.com', service: 9, agree: true, message: 'test' }) });
  assert.strictEqual(r.status, 201);
});

test('serves the website', async () => {
  const r = await fetch(base + '/');
  assert.match(await r.text(), /Maxwell Crest Holding/);
});
