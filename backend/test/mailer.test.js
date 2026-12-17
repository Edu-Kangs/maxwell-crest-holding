const test = require('node:test');
const assert = require('node:assert');

test('Brevo provider posts to the Brevo API with the right fields', async () => {
  process.env.BREVO_API_KEY = 'test-key';
  process.env.MAIL_FROM = 'Maxwell Crest Holding <owner@example.com>';
  process.env.NOTIFY_EMAIL = 'owner@example.com';
  delete require.cache[require.resolve('../src/mailer')];
  const calls = [];
  const realFetch = global.fetch;
  global.fetch = async (url, opts) => { calls.push({ url, opts }); return new Response('{"messageId":"x"}', { status: 201 }); };
  try {
    const mailer = require('../src/mailer');
    assert.strictEqual(mailer.provider, 'brevo');
    await mailer.notifyOwner({ name: 'A', email: 'client@example.com', serviceLabel: 'Test', receivedAt: 'now' });
    assert.strictEqual(calls[0].url, 'https://api.brevo.com/v3/smtp/email');
    assert.strictEqual(calls[0].opts.headers['api-key'], 'test-key');
    const body = JSON.parse(calls[0].opts.body);
    assert.deepStrictEqual(body.sender, { name: 'Maxwell Crest Holding', email: 'owner@example.com' });
    assert.deepStrictEqual(body.to, [{ email: 'owner@example.com' }]);
    assert.deepStrictEqual(body.replyTo, { email: 'client@example.com' });
  } finally {
    global.fetch = realFetch;
  }
});

test('API errors include the status and message', async () => {
  process.env.BREVO_API_KEY = 'bad';
  delete require.cache[require.resolve('../src/mailer')];
  const realFetch = global.fetch;
  global.fetch = async () => new Response('{"code":"unauthorized","message":"Key not found"}', { status: 401 });
  try {
    const mailer = require('../src/mailer');
    await assert.rejects(mailer.notifyOwner({ name: 'A', email: 'c@example.com', serviceLabel: 'T', receivedAt: 'now' }), /401.*Key not found/);
  } finally {
    global.fetch = realFetch;
  }
});
