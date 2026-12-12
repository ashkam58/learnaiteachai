# LearnFun AI Lab

Interactive, musical, comic-style AI education for every age (8 to adult), for families worldwide:
play-first AI labs, a book-aligned curriculum from Python to machine learning with quizzes,
live classes in every time zone, and teacher accounts to enrol students and follow their progress.
Built with Next.js 16 (App Router), React 19, TypeScript and libSQL/SQLite.

The product plan, competitor research and architecture are in [docs/PLAN.md](docs/PLAN.md).

## What's inside

| Area | Routes |
|---|---|
| Marketing | `/` home, `/live-classes`, `/pricing` (auto-detects currency: USD, INR, GBP, EUR, CAD, AUD, AED), `/about`, `/contact` |
| Play-first labs | `/learn` daily hub, `/learn/[lab]` 7 interactive labs with practice rounds |
| Curriculum | `/curriculum`, `/curriculum/[module]`, `/curriculum/[module]/[lesson]`: 7 modules, 58 lessons, 252 quiz questions, a playground per lesson |
| Type and practise | `/practice` Python typing trainer (colour-coded code, visible indentation, WPM/accuracy, then run it); also under every lesson |
| Learn by teaching | Every lesson ends with **Teach Bit**: explain it in your own words (typed or spoken), then catch and fix the mistakes a beginner robot makes; earns a "Ready to teach" stamp and a shareable teach-back card. Teachers see the explanation in `/teach` |
| Teach-in-a-box | `/curriculum/[module]/[lesson]/teach`: printable 45-minute plan per lesson (objectives, timings, misconceptions, pair teach-back, exit ticket, answer key); noindex, canonical to the lesson |
| Glossary | `/glossary`: 107 AI and Python terms, each linked to its lesson (DefinedTermSet structured data) |
| Study guides | `/roadmap` (9 stages + 12-month plan linked to the modules), `/resources`, `/projects` |
| Accounts | `/login`, `/setup` (first admin, one time), `/my` student portal, `/teach` teacher portal |
| Local parent view | `/dashboard` (progress on this device + answer key for every question template) |

### The curriculum
Original LearnFun lessons that follow the topic order of these books, each lesson citing the chapter
to read next (links go to official pages or the authors' free online editions):

| Module | Lessons | Reference books |
|---|---|---|
| 1 Python Foundations | 6 | Miller & Ranum; Goodrich, Tamassia & Goldwasser |
| 2 Algorithms and Data Structures | 10 | Goodrich et al.; Miller & Ranum |
| 3 Data Analysis (NumPy, pandas, Matplotlib) | 8 | Bernd Klein, *Python Data Analysis* |
| 4 Data Preparation | 8 | Jason Brownlee, *Data Preparation for ML*; Müller & Guido |
| 5 Feature Engineering | 6 | Zheng & Casari; Müller & Guido |
| 6 Machine Learning with scikit-learn | 13 |
| 7 LLMs and AI Engineering (tokens, embeddings, attention, sampling, RAG, agents, prompt injection) | 7 | Raschka, *Build a Large Language Model (From Scratch)*; Alammar & Grootendorst, *Hands-On LLMs*; Huyen, *AI Engineering* | Müller & Guido; Bernd Klein, *Machine Learning with Python* |

No text, code or exercises were copied from the books, and the PDFs are not part of the site.
Every lesson has an interactive playground with a challenge, key ideas, a colour-coded and tested
Python example, a type-it-yourself trainer, common mistakes, a try-it task, a quiz and related lessons.

### Google Search Console
1. Deploy. The site URL defaults to `https://learnaiteachai.com`; canonical URLs, the sitemap, robots.txt and
   social cards are built from it. If the host has `NEXT_PUBLIC_SITE_URL` set, it must be that same live
   domain: **never `learnfun.in`**, or Google is told to index pages that don't exist there. After each
   deploy on Hostinger, purge the CDN cache in hPanel so crawlers get the new HTML.
2. Verification is already in place: `public/google93d76f5a51b295fa.html` is served at
   `https://<your-domain>/google93d76f5a51b295fa.html`. In Search Console choose **URL prefix**, enter the
   domain and pick **HTML file**, then press Verify. (Alternative: the **HTML tag** method; put the
   `content` value in `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and redeploy.)
3. In **Sitemaps**, submit `https://<your-domain>/sitemap.xml` (every lab, module, lesson, `/practice` and `/glossary`).
4. `/robots.txt` names search and AI-answer crawlers (Googlebot, OAI-SearchBot, Claude-SearchBot, PerplexityBot…)
   explicitly; set `BLOCK_AI_TRAINING=1` to refuse AI-training crawlers. `/llms.txt` gives AI assistants a map of the site.
5. Use **URL inspection → Request indexing** for the home page, `/curriculum` and `/practice` to speed up the first crawl.

### Teacher and student accounts
1. Set `ADMIN_SETUP_KEY` and open `/setup` once to create the admin account.
2. In `/teach`, add students (name, username, track, time zone, parent contact). A readable password
   is generated and shown once with a "Copy login details" button. Reset it any time.
3. In `/teach/batches`, create live-class batches (track, days, time, time zone, meeting link) and tick
   the students in each. Students see the next class in their own local time.
4. Students sign in at `/login`. Their lab and quiz answers are saved to the server, and the teacher sees
   progress per lesson, every answer (including wrong tries), hints, time, strong ideas and ideas to revise.
5. Admins add more teachers in `/teach/team`.

Anyone can still use the labs and lessons without an account; their progress stays on their device.

## Run it locally

Needs Node.js 20.9+.

```bash
npm install
cp .env.example .env.local     # then set ADMIN_SETUP_KEY to a long random value
npm run dev                    # http://localhost:3000, then open /setup
npm test                       # 119 tests (lesson code examples need a Python with numpy, pandas, scikit-learn, matplotlib)
npm run build && npm start
```

## Configure

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata, sitemap and JSON-LD (default `https://learnfun.in`). |
| `DATABASE_URL` | `file:.data/learnfun.db` locally; `libsql://…turso.io` in production. |
| `DATABASE_AUTH_TOKEN` | Turso token (production only). |
| `ADMIN_SETUP_KEY` | One-time key that unlocks `/setup` until the first admin exists. |
| `NEXT_PUBLIC_PAY_PRO_MONTHLY`, `NEXT_PUBLIC_PAY_PRO_YEARLY` | Optional payment links for Pro; otherwise buttons open WhatsApp with the plan filled in. |

Prices: `src/content/pricing.ts`. Contacts: `src/lib/site.ts`. Curriculum: `src/content/curriculum/`.

## Deploy (Vercel + Turso)

1. Create a Turso database (it replicates close to learners worldwide) and copy its URL and token.
2. Import the repo in Vercel; set the environment variables above; deploy.
3. Open `https://your-domain/setup` once to create the admin.

All public pages (66 in the sitemap) are pre-rendered and served from the CDN; only the portals,
login and the two small API routes run on the server, so traffic spikes on lessons cost almost nothing.
The schema migrates itself on first use.

## Security notes

Passwords are hashed with scrypt; sessions are random tokens stored hashed in the database, in
httpOnly, SameSite=Lax cookies (Secure in production). Logins are rate-limited per IP and username
(in memory: use a shared store such as Upstash Redis when running many server instances). The
progress API rejects cross-origin requests and only accepts known lesson and lab ids.
