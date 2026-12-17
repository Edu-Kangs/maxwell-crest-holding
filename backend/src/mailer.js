// Sends enquiry emails.
//
// Providers (picked automatically, or set EMAIL_PROVIDER=brevo|resend|smtp):
//   brevo  - HTTPS API, free plan. Works on Render's free plan.   Needs BREVO_API_KEY
//   resend - HTTPS API, free plan. Needs a verified domain.       Needs RESEND_API_KEY
//   smtp   - Gmail or any SMTP server. Render's FREE plan blocks SMTP ports 25/465/587,
//            so use this only on a paid instance or another host.
const nodemailer = require('nodemailer');

const env = process.env;
const provider = (
  env.EMAIL_PROVIDER ||
  (env.BREVO_API_KEY ? 'brevo' : env.RESEND_API_KEY ? 'resend' : env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS ? 'smtp' : 'none')
).toLowerCase();
const configured = provider !== 'none';

// "Maxwell Crest Holding <me@gmail.com>" -> { name, email }
function parseAddress(s) {
  const m = /^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/.exec(s || '');
  return m ? { name: m[1].trim() || undefined, email: m[2].trim() } : { email: (s || '').trim() };
}
const fromAddr = () => parseAddress(env.MAIL_FROM || env.SENDER_EMAIL || env.SMTP_USER);

async function postJson(url, headers, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${provider} API returned ${res.status}: ${text.slice(0, 500)}`);
  return text;
}

let smtp = null;
async function send({ to, subject, text, replyTo }) {
  const from = fromAddr();
  if (!from.email) throw new Error('No sender address. Set MAIL_FROM (or SMTP_USER).');

  if (provider === 'brevo') {
    return postJson('https://api.brevo.com/v3/smtp/email', { 'api-key': env.BREVO_API_KEY }, {
      sender: from,
      to: [{ email: to }],
      ...(replyTo ? { replyTo: { email: replyTo } } : {}),
      subject,
      textContent: text,
    });
  }
  if (provider === 'resend') {
    return postJson('https://api.resend.com/emails', { Authorization: `Bearer ${env.RESEND_API_KEY}` }, {
      from: from.name ? `${from.name} <${from.email}>` : from.email,
      to: [to],
      ...(replyTo ? { reply_to: replyTo } : {}),
      subject,
      text,
    });
  }
  if (provider === 'smtp') {
    smtp ||= nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: Number(env.SMTP_PORT || 465),
      secure: String(env.SMTP_SECURE || 'true') === 'true',
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      connectionTimeout: 15000,
    });
    return smtp.sendMail({ from: env.MAIL_FROM || env.SMTP_USER, to, replyTo, subject, text });
  }
  return null;
}

async function notifyOwner(e) {
  if (!configured) return false;
  await send({
    to: env.NOTIFY_EMAIL || fromAddr().email,
    replyTo: e.email,
    subject: `New enquiry: ${e.serviceLabel} - ${e.name}`,
    text: [
      `Name: ${e.name}`,
      `Email: ${e.email}`,
      `Field: ${e.field || 'Not given'}`,
      `Service: ${e.serviceLabel}`,
      `Target journal: ${e.journal || 'Not given'}`,
      `Received: ${e.receivedAt}`,
      '',
      e.message || '(no message)',
    ].join('\n'),
  });
  return true;
}

async function confirmClient(e) {
  if (!configured || String(env.SEND_CONFIRMATION || 'true') !== 'true') return false;
  await send({
    to: e.email,
    replyTo: env.NOTIFY_EMAIL,
    subject: 'We received your enquiry - Maxwell Crest Holding',
    text: [
      `Dear ${e.name},`,
      '',
      `Thank you for contacting Maxwell Crest Holding about: ${e.serviceLabel}.`,
      'We will review your details and reply with a fixed fee and timeline, usually within one working day.',
      '',
      'Please note: our fees exclude journal article processing charges (APCs), acceptance is never guaranteed,',
      'and authorship always stays with the people who did the research.',
      '',
      'Maxwell Crest Holding',
    ].join('\n'),
  });
  return true;
}

module.exports = { provider, configured, send, notifyOwner, confirmClient };
