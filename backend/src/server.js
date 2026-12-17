require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const path = require('path');
const fs = require('fs');
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { services, fields } = require('./content');
const mailer = require('./mailer');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const FRONTEND = path.join(__dirname, '..', '..', 'frontend');
const STORE = path.join(__dirname, '..', 'data', 'enquiries.jsonl');
const origins = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);

app.set('trust proxy', 1);
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:'],
        scriptSrc: ["'self'"],
        connectSrc: ["'self'"],
      },
    },
  })
);
app.use(express.json({ limit: '20kb' }));

// CORS, only for origins listed in ALLOWED_ORIGINS
app.use('/api', (req, res, next) => {
  const o = req.headers.origin;
  if (o && origins.includes(o)) {
    res.setHeader('Access-Control-Allow-Origin', o);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.get('/api/health', (req, res) => res.json({ ok: true, email: mailer.configured, provider: mailer.provider }));
app.get('/api/services', (req, res) => res.json(services));
app.get('/api/services/:id', (req, res) => {
  const s = services[Number(req.params.id)];
  return s ? res.json(s) : res.status(404).json({ error: 'Service not found' });
});
app.get('/api/fields', (req, res) => res.json(fields));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many enquiries from this address. Please try again later.' } });

const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

app.post('/api/enquiries', limiter, async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.status(200).json({ ok: true }); // honeypot: silently drop bots

  const e = {
    name: clean(b.name, 120),
    email: clean(b.email, 200),
    field: clean(b.field, 80),
    journal: clean(b.journal, 200),
    message: clean(b.message, 5000),
    service: b.service === null || b.service === undefined || b.service === '' ? null : Number(b.service),
    receivedAt: new Date().toISOString(),
  };
  if (!e.name) return res.status(400).json({ error: 'Please enter your name.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (b.agree !== true) return res.status(400).json({ error: 'Please confirm that you have read our terms.' });
  if (e.service !== null && !services[e.service]) return res.status(400).json({ error: 'Unknown service.' });
  if (e.field && e.field !== 'Other' && !fields.some(f => f.name === e.field)) e.field = '';

  const s = e.service === null ? null : services[e.service];
  e.serviceLabel = s ? `${s.name} ($${s.feeUSD.toLocaleString('en-US')})` : 'Not sure yet';

  try {
    fs.mkdirSync(path.dirname(STORE), { recursive: true });
    fs.appendFileSync(STORE, JSON.stringify(e) + '\n');
  } catch (err) {
    console.error('Could not save enquiry:', err.message);
  }

  try {
    await mailer.notifyOwner(e);
    await mailer.confirmClient(e).catch(err => console.error('[email] Confirmation to client failed:', err.message));
  } catch (err) {
    // Full error goes to the server log (Render > your service > Logs).
    console.error(`[email] Notification via ${mailer.provider} failed:`, err.code || '', err.message);
    return res.status(502).json({ error: 'We could not send your enquiry. Please email us directly.' });
  }
  res.status(201).json({ ok: true });
});

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.use(express.static(FRONTEND, { extensions: ['html'] }));
app.get('*', (req, res) => res.sendFile(path.join(FRONTEND, 'index.html')));

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Maxwell Crest Holding running at http://localhost:${PORT}`);
    console.log(mailer.configured ? `Email provider: ${mailer.provider}` : 'Email is not configured: enquiries are saved to backend/data/enquiries.jsonl only.');
  });
}

module.exports = app;
