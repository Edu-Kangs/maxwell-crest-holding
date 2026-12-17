# Maxwell Crest Holding website

Company website for **Maxwell Crest Holding**, a publication-support firm offering 18 services
(editing, journal formatting, data-analysis review, literature-review support, submission help
and predatory-journal checks) at fixed fees from USD 500 to 2,500.

- **Frontend:** plain HTML, CSS and JavaScript. No build step. Multi-page with hash routing
  (`#services`, `#service-original-research`, `#contact`, ...).
- **Backend:** Node.js + Express. Serves the site, exposes a small JSON API and receives
  quote requests from the contact form, saves them and emails them to you.

## Folder structure

```
maxwell-crest-holding/
├── frontend/
│   ├── index.html        # all pages (home, services, service detail, how we work, fields, principles, FAQ, contact)
│   ├── css/styles.css    # design (steel grey, black, red), light and dark mode, mobile layout
│   ├── js/data.js        # ALL content: services, fees, categories, fields of study  <- edit prices here
│   ├── js/app.js         # page routing, service cards, filters, fee chart, contact form
│   └── favicon.svg
├── backend/
│   ├── src/server.js     # Express server + API
│   ├── src/content.js    # reads frontend/js/data.js so the API uses the same services and fees
│   ├── src/mailer.js     # sends the enquiry email (and an optional confirmation to the client)
│   ├── test/api.test.js  # API tests (npm test)
│   ├── .env.example      # settings template
│   └── package.json
├── render.yaml           # one-click deploy on Render (optional)
└── .gitignore
```

## Run it on your computer

You need [Node.js 18 or newer](https://nodejs.org).

```bash
cd backend
npm install
cp .env.example .env      # Windows: copy .env.example .env
# open .env and fill in the SMTP settings (see below)
npm start
```

Open http://localhost:3000. Run the tests with `npm test`.

Without SMTP settings the site still works: enquiries are saved to `backend/data/enquiries.jsonl`.

### Email settings

The server can send email three ways. It picks the first one you set up:

| Option | Free | Works on Render free plan | What you need |
|--------|------|---------------------------|---------------|
| **Brevo** (recommended) | Yes, 300 emails a day | Yes | `BREVO_API_KEY` and a verified sender |
| Resend | Yes | Yes | `RESEND_API_KEY` and your own verified domain |
| SMTP (Gmail) | Yes | **No**, Render's free plan blocks SMTP ports 25, 465 and 587 | `SMTP_*` and a Gmail App Password |

**Brevo setup**
1. Create a free account at https://www.brevo.com.
2. Senders, Domains & Dedicated IPs > Senders > Add a sender: `edwardmaxwell112@gmail.com`, then confirm the code Brevo emails you.
3. SMTP & API > API Keys > Generate a new API key. Copy it (it is shown once).
4. Put it in `.env` (or Render > Environment) as `BREVO_API_KEY`.

New enquiries go to `NOTIFY_EMAIL`. Reply-To is set to the client's address, so you can answer straight
from your inbox. If an email fails, the real reason is written to the server log, starting with `[email]`.
`/api/health` shows which provider is active.

## API

| Method | Path                 | What it does                                 |
|--------|----------------------|----------------------------------------------|
| GET    | `/api/health`        | Server status and whether email is set up    |
| GET    | `/api/services`      | All 18 services with fees                    |
| GET    | `/api/services/:id`  | One service                                  |
| GET    | `/api/fields`        | The 7 fields of study                        |
| POST   | `/api/enquiries`     | Quote request from the contact form          |

`POST /api/enquiries` body:

```json
{ "name": "Jane Doe", "email": "jane@example.com", "field": "Natural Sciences",
  "service": 8, "journal": "", "message": "About 6,000 words...", "agree": true }
```

It validates the input, ignores bots (hidden `website` field), allows 10 enquiries per IP per
15 minutes, saves the enquiry and emails it.

## Push to GitHub

```bash
cd maxwell-crest-holding
git init
git add .
git commit -m "Maxwell Crest Holding website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/maxwell-crest-holding.git
git push -u origin main
```

`.env` and `node_modules` are in `.gitignore`, so your email password is never uploaded.

## Put it online

**Option A, full site with working form (recommended): Render**
1. Sign in at https://render.com with GitHub and choose New > Blueprint, then pick this repository
   (it reads `render.yaml`). Or choose New > Web Service with root directory `backend`,
   build command `npm install` and start command `npm start`.
2. Add `BREVO_API_KEY` under Environment (see Email settings).
Railway, Fly.io or any VPS with Node work the same way.

**Option B, frontend only: GitHub Pages (free)**
Settings > Pages > deploy from branch `main`, folder `/frontend` (or move the frontend files to
`/docs`). The site works fully, but with no backend the contact form falls back to showing the
enquiry with a Copy button so the visitor can email it. To use a backend hosted elsewhere, set
`<meta name="api-base" content="https://your-backend.onrender.com">` in `frontend/index.html`
and add the Pages address to `ALLOWED_ORIGINS` in the backend's `.env`.

## Editing content

- **Prices and service wording:** `frontend/js/data.js` (array `MC.S`: category, name, description, scope, fee).
  The backend reads the same file, so you only change it once.
- **Contact email:** search `edwardmaxwell112@gmail.com` in `frontend/index.html` and `backend/.env`.
- **Colours:** variables at the top of `frontend/css/styles.css` (`--red`, `--steel`, `--dark`).

## Terms shown on the site

Fees cover editing, formatting, analysis and submission support only. They exclude journal APCs.
Acceptance is never guaranteed, and authorship stays with the people who did the research.
