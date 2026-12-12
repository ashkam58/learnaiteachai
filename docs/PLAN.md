# LearnFun AI Lab — product and architecture plan

**One line:** a daily, Brilliant-style AI school for every age, where learners *play with* the
ideas behind AI (data, neurons, learning, vision, language) before they ever read a formula,
with free self-study paths, paid live classes, and a parent view that shows real progress.

Owner: LearnFun · https://learnfun.in · WhatsApp +91 80024 16363 · Phone +91 88396 94312
Status: Phase 1 built in this repository (see *What is built* at the end).

---

## 1. Who it is for

| Audience | Age | What they want | What we give them |
|---|---|---|---|
| **Explorers** | 8–12 | Fun, short, playful, no typing walls | Drag-and-drop labs, mascot, music, stars, easy-to-medium rounds |
| **Builders** | 13–17 | Understand how ChatGPT-style AI works, school projects | Same labs with the maths switched on, harder rounds, Python snippets, project ladder |
| **Engineers** | 18+ / college / career switchers | A credible path to an AI-engineer job | Full roadmap, books, free courses, project portfolio plan, hard rounds, live bootcamp |
| **Parents & teachers** | — | Is it safe, worth it, working? | Clear outcomes, method, honest pricing, parent dashboard with answers, mistakes and time |

One product, three "lenses". The lens changes the difficulty mix and turns on the
*Engineer's corner* (formulas and code). It never locks anyone out: an 9-year-old can open the
Engineer lens and a 40-year-old can start with Explorer. Low floor, high ceiling.

## 2. The daily loop (why people come back every day)

1. **Open the app → Today.** Streak flame, XP bar toward a small daily goal (30 XP ≈ 8–12 min).
2. **Question of the Day.** One question, the same for everyone that day (seeded by the date),
   so families and classes can compare. +10 XP bonus once per day.
3. **Review due.** Anything answered wrong comes back after 1, 3 and 7 days (Leitner boxes).
   Short mixed review keeps old labs alive (retrieval practice, spacing).
4. **Continue the season.** The next lab in the path: play → see → name it → practise.
5. **Close with a win.** XP, stars, streak, a musical "level up" phrase. Nothing nagging.

Retention levers we use on purpose: streak + gentle daily goal, a public daily question,
spaced review, visible mastery stars, new numbers every round (never the same quiz twice).
Levers we refuse: dark-pattern loss messaging, endless notifications, pay-to-continue streaks.

## 3. Curriculum

### Season 1 — "How machines learn" (built)

| # | Lab | Big idea | Concrete (play) | Pictorial (see) | Abstract (name it) |
|---|---|---|---|---|---|
| 1 | Teach a Machine | Data → pattern → rule → test | Sort fruit into baskets | Drag a fence along a size ruler | `if size < t: lemon` + accuracy |
| 2 | Build a Neuron | Weighted sum, bias, decision line | Drag a point, watch it fire | Turn weight and bias knobs, line moves | `z = w1·x1 + w2·x2 + b`, perceptron rule |
| 3 | Loss Valley | Gradient descent, learning rate | Roll a ball to the bottom | Slope arrow tells downhill | `w ← w − η·L'(w)`, overshoot, local minima |
| 4 | How Computers See | Pixels, filters, convolution | Paint pixels | Slide a 3×3 window, heat map | Sum of products, edge kernels, output size |
| 5 | Token Chopper | Tokenisation, vocab IDs | Cut a word into pieces | Live token chips, IDs | Greedy longest-match, context and cost |
| 6 | Next-Word Machine | Language models predict the next token | Find every word after "robot" | Probability bars | `P(next|word)`, greedy vs sampling, temperature |
| 7 | Word Map | Embeddings, similarity, analogies | Drop words where they belong | Nearest-neighbour lines | Vectors, distance, `king − man + woman` |

Every lab follows the same arc so learners never relearn the interface:

`Cinematic title → Play (I do) → Guided step (we do) → Challenge (you do) → Warm-up round
(easy) → Core round (medium) → Boss round (hard) → Recap cards → Next lab`

### Season 2 — "How chatbots think" (next)
Attention spotlight · Transformers block-by-block · Training vs fine-tuning · Prompting as
programming · Hallucination detective · AI ethics: bias in data (lab where a skewed dataset
produces a skewed robot).

### Season 3 — "Build with AI" (teens and adults)
RAG: give the robot a library · Tools and agents · Evals: grading a model fairly ·
Deploying a model as an API · Cost and latency budgeting · Safety and red-teaming basics.

### Practice design
- Every question is a **generator** (template + random numbers), so each round has fresh
  variations, and the answer and worked solution are computed, never typed by hand.
- Three levels per lab: easy (recall and apply), medium (multi-step), hard (transfer,
  reasoning about why). About 45 generators across Season 1.
- **Step-wise checking:** multi-step questions check each intermediate step, so the learner
  sees exactly which step went off track.
- **Productive failure:** first miss → friendly nudge plus the hint; second miss → the full
  worked solution, and the concept goes into the review queue.
- **Teacher answer key:** every generator has a worked example in the grown-ups area,
  kept apart from the student flow.

## 4. Screens

| Route | Purpose | Notes |
|---|---|---|
| `/` | Home: show the real experience, explain it to parents, convert | Live neuron toy in the hero, daily loop, paths, labs, method, pricing teaser, FAQ |
| `/learn` | Today hub | Streak, daily goal, Question of the Day, review queue, season map, lens picker |
| `/learn/[lab]` | Lesson player + crawlable overview | Focus mode hides all chrome; overview text, glossary, code and further reading render on the server for SEO |
| `/roadmap` | How to become an AI engineer | 9 stages, each with free courses, books and a project |
| `/resources` | Every free link, filterable by age, level and type | All links checked |
| `/projects` | Build-first project ladder for each age | |
| `/pricing` | Self-paced plans and live classes, INR/USD | CTAs open WhatsApp with the plan pre-filled, or a payment link when configured |
| `/about` | Method and honesty page | CPA, gradual release, data and privacy |
| `/contact` | Phone, WhatsApp, website | |
| `/dashboard` | Parent and teacher view | Behind a grown-ups check; not indexed |

Navigation: one slim 56 px bar that hides while scrolling down and returns on scroll up;
inside a lesson, focus mode removes it entirely. This fixes the "nav hides the content" issue.

## 5. Research summary

### Competitor pricing (checked December 2026; third-party figures vary)
| Offer | Price seen | Source |
|---|---|---|
| Brilliant Premium (self-paced, US) | ~$25–30/month, ~$150–240/year | [Brilliant help](https://brilliant.org/help/pricing-and-plans/how-much-does-brilliant-premium-cost/), [Recurdash](https://recurdash.com/subscription-pricing/brilliant), [Skillscouter](https://skillscouter.com/brilliant-review-math-science-coding/) |
| Codingal group classes (kids, India) | ₹650–800 per class; 8 classes ≈ ₹8,999/month | [Codingal curriculum PDF](https://fastly.codingal.com/pdfs/grade-6-8-curriculum.pdf), [GrabOn](https://www.grabon.in/codingal-coupons/) |
| Codingal 1:1 | ₹1,300 per session (listed as 35% off ₹2,000) | [Codingal llms-full.txt](https://www.codingal.com/en-us/llms-full.txt) |
| Scaler AI Engineering (IIT Roorkee, 3 months) | ₹76,699 | [Scaler blog](https://www.scaler.com/blog/ai-engineering-course-fees-in-india-cost-eligibility-career-scope/) |
| Typical live AI course, India | ₹30,000–80,000 | [InterviewBit](https://www.interviewbit.com/varsity/blog/generative-ai-course-fees/) |
| DeepLearning.AI Pro (labs, certificates) | ~$25/month (videos stay free) | [Dataquest](https://www.dataquest.io/blog/best-ai-engineering-courses/) |

### Proposed LearnFun pricing (edit in `src/content/pricing.ts`)
| Plan | INR | USD | Why it wins |
|---|---|---|---|
| **Free** — all labs, daily question, streaks, review, roadmap | ₹0 | $0 | SEO, trust, word of mouth |
| **Pro self-paced** — Free + weekly live AI Clinic (group, 45 min) + project feedback on WhatsApp + monthly parent report | ₹299/mo or ₹2,499/yr | $6/mo or $49/yr | ~1/5 of Brilliant, with humans included |
| **Live small group** (max 6, 8 × 60 min/month) | ₹2,999/mo (₹375/class) | $49/mo | about half of Codingal group per class |
| **Live 1:1** (8 × 60 min/month) | ₹7,999/mo (₹1,000/class) | $129/mo | below Codingal 1:1 |
| **AI Engineer cohort** (adults, 12 weekends, portfolio of 4 projects) | ₹24,999 | $399 | about one third of Scaler's 3-month course |

All live plans start with a free demo class. Annual self-paced = about 2 months free.
These numbers are a recommendation, not a decision: confirm them before launch.

### Free resources and books
All links on `/resources` and `/roadmap` were checked on 11 Dec 2026 (HTTP 200).
O'Reilly and Packt pages block automated checks, so books link to the authors' own pages
(huyenchip.com, llm-book.com, the GitHub companion repos) instead.

## 6. Pedagogy, applied

- **CPA:** every lab starts with movable objects, then a diagram, then notation.
- **I do → We do → You do → Create:** encoded as the lab micro-steps, then rounds.
- **Concept-first discovery:** learners find the rule (e.g. the fence position) before it
  is named.
- **Dynamic proof:** the update rule, the convolution sum and the bigram probability are
  shown filling in with the learner's own numbers.
- **Feedback says** what happened, why, what was right, what to try next. No red crosses.
- **Spacing and retrieval:** review queue (1/3/7 days), Question of the Day, recap cards.

## 7. Design system

- **Look:** comic-book pop art plus playful neo-brutalism: 3 px ink outlines, hard offset
  shadows, subtle halftone dots, speech bubbles, POP!/ZAP! bursts, 2.5D push-down buttons.
- **Calm canvas, neon accents:** warm paper background `#FFF7E8`, ink `#16131A`; accents used
  only for action and feedback: electric blue `#2D5BFF`, hot pink `#FF3D7F`, sun yellow
  `#FFD23F`, mint `#16C68A`. Four accents plus ink and paper.
- **Type (3 families):** Bangers for comic sound effects and giant numbers, Lexend for
  everything readable (body ≥ 18 px), JetBrains Mono for equations and code.
- **Targets:** every control ≥ 48 × 48 px, visible focus rings, keyboard support, WCAG 2.2 AA
  contrast, `prefers-reduced-motion` respected.

## 8. Sound and voice

- Tone.js, loaded only after the first tap (keeps first load fast, obeys autoplay rules).
- Music on by default: a quiet 84 BPM groove (soft kick, brushed hat, Rhodes-style chords,
  kalimba arpeggio) that ducks when the learner answers.
- Every control has its instrument: wooden click for buttons, marimba for sliders,
  snap for drops, bubble pop for chips.
- **Meaningful sonification:** pitch follows accuracy in the neuron lab, loss in the valley
  (the tonic resolves at the minimum), pixel brightness in the image scan, word probability in
  the language lab.
- Correct streaks climb a pentatonic scale; mistakes get a soft woodblock, never a buzzer.
- One-tap mute (and the **M** key), separate music, effects and narration switches, volume.
- **Voice:** every speech bubble can be read aloud (Web Speech API, Indian English voice when
  available); the Token lab accepts spoken sentences where the browser supports it.
- The whole app works with sound off.

## 9. Architecture for millions of daily learners

**Principle: the hot path never touches a server we run.**

- **Next.js 16 App Router**, React Server Components, TypeScript.
- Every marketing page, roadmap, resource page and every lab page is **statically generated**
  at build time and served from a CDN edge (Vercel, Cloudflare or any static host behind a CDN).
  A million learners cost about the same as a thousand.
- Interactivity is in small client islands; Tone.js and GSAP load only where used.
- **Progress is local-first** (Zustand persisted to localStorage, versioned) so the app is
  instant and works offline after the first visit.
- Questions are generated on the device from seeds: no question database to scale.

**Phase 2 (accounts and payments):**
- Auth.js (email magic link + Google) or Clerk.
- Postgres (Neon/Supabase) with Drizzle ORM; one `events` table (append-only attempts) plus
  a `progress` snapshot per learner. Sync = POST a batch of local events on idle; merge by
  event id, so offline days are not lost.
- Upstash Redis for rate limits, daily-question stats and leaderboards.
- Razorpay Subscriptions (UPI AutoPay, cards) for India; Stripe Billing for international;
  webhooks write entitlements to Postgres; the client only reads entitlements.
- PostHog for product analytics (retention cohorts, funnel: visit → first lab → day-7 return);
  Sentry for errors; Vercel Speed Insights for Core Web Vitals.
- Content can move from TypeScript files to MDX or a headless CMS (Sanity) without changing
  routes.
- i18n: Hindi and Hinglish narration next (`/hi/...` routes with `hreflang`).

**Performance budget:** LCP < 2.0 s on 4G mid-range Android, CLS < 0.05, INP < 200 ms,
first-load JS ≤ 160 kB gzip on marketing pages (measured in Phase 1: ~148 kB on the home page,
of which ~130 kB is React and Next.js itself; lab pages ~206 kB). Tone.js (~90 kB) loads only
after the page is idle, and each lab's code loads only on its own page.

## 10. SEO plan

- Unique title and description on every page; canonical URLs; Open Graph and Twitter cards;
  generated OG images.
- Semantic HTML, one `h1` per page, logical headings, descriptive alt text.
- JSON-LD: `EducationalOrganization` (site-wide), `Course` per lab (free, online, workload),
  `BreadcrumbList` on lab pages, `ItemList` on the roadmap.
- `sitemap.xml` (all static routes and labs) and `robots.txt` (dashboard excluded).
- Evergreen pages that answer real searches: "how to become an AI engineer", "free AI courses",
  "AI projects for kids", "what is a neural network", "how does ChatGPT predict words",
  "what is gradient descent". Each lab page has a server-rendered explainer, glossary,
  Python snippet and further reading, so it ranks even though the lab itself is interactive.
- No fake reviews, no invented numbers of students, no keyword stuffing.

## 11. Metrics

North star: **weekly learners who complete ≥ 3 daily goals.**
Supporting: day-1 / day-7 / day-30 return, labs completed per learner, boss-round pass rate,
review queue cleared, demo bookings from WhatsApp, demo → paid conversion.

## 12. Roadmap

| Phase | Scope |
|---|---|
| **1 (this repo)** | Site, 7 labs, ~45 question generators, daily loop, review, parent dashboard, audio, voice, SEO |
| 2 | Accounts + sync, Razorpay/Stripe subscriptions, PostHog, Hindi narration |
| 3 | Season 2 labs, class codes for teachers, weekly parent email/WhatsApp report |
| 4 | Season 3 (build with AI) with an in-browser Python sandbox (Pyodide), certificates |

## What is built

See `README.md` for how to run it. Phase 1 is complete and static: no server, database or
payment account is needed to run it.

---

## Update (11 Dec 2026): curriculum, accounts, live classes, global pricing

**Book-aligned curriculum.** Six modules and 51 lessons follow the topic order of seven reference
books supplied by LearnFun (Miller & Ranum; Goodrich, Tamassia & Goldwasser; Bernd Klein ×2;
Jason Brownlee; Zheng & Casari; Müller & Guido). Lessons are original explanations: nothing is
copied, the PDFs are not hosted, and each lesson cites the chapter to read next with a link to an
official page or the author's free online edition. Every Python example is executed in the test suite
and must print exactly what the lesson shows. Three assignable tracks: AI Explorers (8–12, the labs),
Python and Data (12–16), AI & ML Engineer (15+/adults, everything).

**Accounts.** Admin → teachers → students. Teachers add students, assign a track, group them into
live batches (schedule stored in the batch's time zone, displayed in each viewer's local time), and see
every answer, wrong try, hint, time, completion and weak concept. Data lives in libSQL: a SQLite file
locally, Turso in production. Public pages remain static; signed-in state is fetched from `/api/me`.

**Global pricing (proposal, USD base, regional prices set by hand).**

| Plan | USD | INR | GBP | EUR | Benchmarks |
|---|---|---|---|---|---|
| Pro | $9/mo or $79/yr | ₹299 / ₹2,499 | £7 / £65 | €8 / €75 | Brilliant ~$25–30/mo |
| Live small group (8 × 60 min) | $99/mo (~$12/class) | ₹2,999 | £79 | €92 | Outschool ~$17–35/class; CodeWizardsHQ ~$99–149/mo |
| Live 1:1 (8 × 60 min) | $199/mo (~$25/class) | ₹7,999 | £159 | €185 | Juni ~$275–299/mo for 4 classes |
| AI Engineer cohort (12 weekends) | $499 | ₹24,999 | £399 | €459 | Scaler ₹76,699 (3 months) |

Sources: [Outschool AI classes](https://outschool.com/classes/ai-for-kids-fun-beginner-projects-in-artificial-intelligence-9jLj48yU),
[CodeWizardsHQ pricing](https://www.codewizardshq.com/pricing/), [Juni review](https://myengineeringbuddy.com/blog/juni-learning-reviews-alternatives-pricing-offerings).
CAD, AUD and AED are in `src/content/pricing.ts`.

**Next steps.** Payment links per currency (Stripe Payment Links for USD/GBP/EUR, Razorpay for INR),
parent logins that read their child's progress, a weekly email/WhatsApp report generated from the
attempts table, a shared rate-limit store (Upstash) for multi-instance deployments, Hindi narration.

---

## Update (11 Dec 2026, later): type-and-practise, more book topics, Search Console

- **Colour-coded Python everywhere.** Lesson and lab code uses a tokenizer (`src/lib/pyHighlight.ts`):
  keywords, built-ins, strings, numbers, comments, function and class names each get a colour, with
  line numbers and coloured indentation rails so nesting is visible at a glance.
- **Type it yourself.** A strict typing trainer under every lesson and lab, and a dedicated `/practice`
  page with 10 warm-ups for ages 8+. Wrong keys never advance, untyped indentation shows as dots, Tab
  types four spaces, beginners can let Enter auto-indent, and WPM/accuracy/combo are tracked with musical
  feedback. Finishing unlocks **Run it**, which plays the verified output in a terminal (+10 XP).
- **Eight more book topics**, each with tested code, a quiz and its own playground:
  dynamic programming (LCS table), Dijkstra's shortest paths (be the algorithm), reshaping and stacking
  arrays (flying tiles), reading and writing data (fix a messy CSV), discretisation (uniform vs quantile
  bins), regression trees (depth vs test error), support vector machines (widest margin, kernel view),
  and training a neural network from scratch (live XOR training with loss curve).
- **SEO.** `/glossary` (97 terms, DefinedTermSet), `/practice` (LearningResource), a social card per
  lesson, module and lab, related-lesson links, and both new pages in the sitemap. Google Search Console
  verification file in `public/`; steps in the README.

---

## Update (12 Dec 2026): learn-by-teaching, teacher kits, crawlability fix

- **Crawlability bug fixed.** learnaiteachai.com was live and answered crawlers with 200, but every
  canonical tag, the sitemap and robots.txt pointed at learnfun.in (where those pages 404), because the
  site URL fell back to learnfun.in. The default is now learnaiteachai.com; `.env.example` corrected.
- **AI search.** robots.txt names search/answer crawlers explicitly; `BLOCK_AI_TRAINING=1` opts out of
  training crawlers. `/llms.txt` lists every lab, module and lesson. Structured data already covered
  EducationalOrganization, Course, LearningResource, BreadcrumbList and DefinedTermSet.
- **Teach Bit (protégé effect).** Each lesson opens with a mission ("you'll teach this to Bit") so learners
  study expecting to teach, and ends with a teach-back: explain in your own words (typed or by voice;
  key ideas ticked as you write), then judge Bit's four statements. Two are planted misconceptions drawn
  from the quiz's wrong answers, each with a fix to choose and the reason. Three rounds per lesson.
  Stamp + 20 XP; result and explanation sync to the teacher view; shareable card (WhatsApp, copy, share).
- **Teach-in-a-box.** A printable 45-minute plan for every lesson: hook, I do, we do, you do, pair
  teach-back with a keyword checklist, exit ticket, misconceptions and an answer key.
- **Fixes.** Buttons on dark panels were yellow-on-yellow (a link colour rule outranked button colours);
  per-class prices now round to whole rupees (₹375, not ₹374.90).

---

## Update (12 Dec 2026, later): Module 7, deeper teach-back, open-source picks

- **Module 7: LLMs and AI Engineering** (7 lessons, tested Python, quizzes, a playground each):
  tokens and byte-pair encoding (predict the next merge), embeddings and semantic search (aim a query
  vector), attention (steer what "it" attends to), sampling (temperature, top-k, top-p dice), RAG
  (keyword vs meaning retrieval, k, made-up answers), tool calling and agents (be the agent loop, with
  trap tools and a step limit), prompt injection (crack a vault bot through four levels of defence; the
  last, least privilege, can't be cracked). It fills the roadmap's two LLM stages and the AI engineer track.
- **Teach Bit, deeper:** choose the audience (Bit, a 10-year-old, a busy manager), pasting is blocked
  so explanations come from memory, and Bit ends with a "But why?" question about a statement it got
  right.
- **Resources:** an open-source section with licences read from each repository (permissive /
  share-alike / read-only), plus AI Snake Oil, Co-Intelligence, Teaching with AI, Build a Reasoning
  Model and Speech and Language Processing. Several licence claims in the external report were wrong
  (e.g. Understanding Deep Learning is CC BY-NC-ND); the site lists what the repositories actually say.

## Update (12 Dec 2026, evening): honest audit, real coding practice, ask-a-teacher inbox

**Audit before building.** Every lesson was measured: about 165 words of teaching text on average, 4.3 fixed quiz
questions, one playground each, and no place to write and run your own code. That last gap mattered most, so it
was fixed first.

- **Drag and drop fixed** (`src/learn/useDragDrop.tsx`): drops count within 36 px of a basket, the page scrolls
  while you hold a token near the edge, floating buttons stop catching the drop, the dragged picture is centred
  on the pointer, and a stale tap-selection clears. Sorter baskets now sit side by side so both are on screen.
- **Code it yourself, in every lesson**: 58 exercises, real Python via Pyodide in a module Web Worker; Check runs
  hidden tests, Step through shows each line and variable (Python Tutor-style), charts render, endless loops stop
  at 12 s. All 58 verified in CPython by the test suite.
- **Ask a teacher**: `/ask` form with honeypot, rate limit, consent tick-box for contact details and a note for
  under-18s; `/teach/inbox` for staff (schema migration 2: `submissions`).
- **Book-by-book map** `/roadmap/books`: 85 chapters from the 7 PDFs' tables of contents, 61 with a lesson,
  16 partly, 7 planned, 1 later, plus the next 17 lessons to build.

Still not built: an AI tutor or AI grading (needs a paid model API and a budget), server-side code sandboxes,
public portfolios, spaced-repetition review across lessons, and longer reading content per lesson.
