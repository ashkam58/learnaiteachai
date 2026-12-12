# Honest reassessment and the next iteration

Written 12 Dec 2026, after the step-lesson pilot went live (commit 96d14c3).

## The short answer

**Does LearnFun help people understand AI?** It helps them understand *how machine learning
works*: how a model learns from data, what a neuron and a loss are, how a computer sees
pixels, and how a chatbot picks the next token. It does that better than most sites, because
learners play with it, practise it with fresh questions and explain it back. It does **not
yet** help people understand *what AI means for their lives*: why chatbots make things up,
where bias comes from, privacy, deepfakes, and how to use AI well and honestly. That half is
almost entirely missing.

**Is it the best web app to learn AI?** No, not today, and no site is the best at
everything. LearnFun is a credible, distinctive product for one audience: **families in India
who want a teacher-led path from playful AI labs to real Python and machine learning**. For
that audience the mix (labs, real Python in the browser, teach-back, teacher dashboard and live
classes, at about half the per-class price of a big rival) is strong. Against the best free and
paid products on any single dimension, it is behind.

## What I checked

- **Content audit (all 58 lessons, 7 labs):** zero lessons mention hallucination, privacy,
  deepfakes or ethics. "Bias" appears only as a neuron's bias parameter; "fairness" appears
  once. Only 2 of 58 lessons use the dense step format.
- **Live site, measured on learnaiteachai.com:** the lesson page draws its main content in
  0.6 s, loads 288 KB of compressed JavaScript in 30 requests, and has no unlabelled buttons,
  inputs or images. Every page carries about 600 KB of uncompressed JavaScript (fine, could be
  trimmed). English only.
- **Measurement:** there are no product analytics on the site. Signed-in students' answers
  reach the teacher dashboard, but nothing tells you which parts people finish, where they quit,
  or whether they remember a week later. **Today there is no evidence either way that it
  works**, and no real reviews (rightly: none have been invented).
- **Quality:** 182 automated tests, including 690 lesson programs run through real Python.

## Scorecard against the field (1 = weak, 5 = best in class)

| Dimension | Us | Best in class (evidence) | Gap |
|---|---|---|---|
| Intuition for how ML works | 4 | 3Blue1Brown, TensorFlow Playground | Labs are broad and playable; the best single explainers go deeper on one topic |
| How LLMs work | 3 | Brilliant's *How AI Works* (31 lessons, 139 exercises); Transformer Explainer (real GPT-2 in the browser, 125,000+ users) | Our 7 LLM lessons are short and nothing runs a real model |
| AI literacy and societal impact | 1 | Code.org / CodeAI *How AI Works* (free, covers ethics); Elements of AI (over 2 million sign-ups); AI4K12 "societal impact" big idea | **Missing** |
| Hands-on with real models | 1 | Teachable Machine (train on your webcam), Transformer Explainer | Every lab is a simulation |
| Depth per lesson | 2 | Brilliant, books | 2 of 58 lessons are dense |
| Practice and feedback | 4 | Brilliant, Khan Academy | Exercises, generated drills, spaced review, all answers verified by real Python |
| Coding in the browser | 4 | Kaggle, Codecademy | Real Python with numpy, pandas, scikit-learn; no notebooks or datasets of your own yet |
| Teacher and class tools | 4 | Code.org / CodeAI (free teacher training) | Dashboard, inbox, printable plans; no "hardest questions" view yet |
| Personal help (tutor) | 2 | Khanmigo (an NBER study found gains similar to plain Khan Academy practice) | Human teachers via live classes and the inbox; no AI tutor |
| Motivation and community | 2 | Brilliant, Duolingo-style apps | XP and streaks; no community, projects gallery or certificates |
| Proof that it works | 1 | Elements of AI, Khan Academy | No analytics, no learner data yet |
| Price and access (India) | 4 | Codingal group ≈ ₹709 a session | Ours ≈ ₹375 a class; English only |

## The next iteration: 4 weeks, in this order

The order follows impact on "do people understand AI", and the rule from the content plan:
measure before scaling.

### Week 1: measure, then fix the biggest content gap (built 13 Dec 2026, not yet deployed)

1. **Learning analytics you own** (2 days). Record part started and finished, skills-check
   score, drill and review accuracy and where people quit, for signed-in students *and*
   anonymous visitors (aggregate only, no personal data). Add a **Content health** page in
   `/teach`: hardest cards, parts people abandon, and 7-day retention. Without this, every later
   decision is a guess.
2. **AI for Everyone, part 1** (3 days). A new short track in the step format, no coding, for
   ages 10+ and parents. The first three lessons:
   - What AI is (and isn't): rules versus learning from data, using the existing labs.
   - Why chatbots make things up: next-word prediction produces fluent but false answers; spot
     the made-up fact.
   - Bias comes from data: train the fruit sorter on skewed data and watch it fail on new fruit.

### Week 2: finish AI for Everyone, and add the first real model

3. **AI for Everyone, part 2** (3 days):
   - Privacy and what you share with AI apps.
   - Deepfakes and checking sources, using made-up examples only and never real people.
   - Using AI well: prompting, checking answers, and honest homework use.
4. **Train-your-own model lab** (2 days). Learners draw shapes or digits, train a small neural
   network in the browser on their own drawings, and watch it get better or worse. It's real
   training, not a simulation, and needs no download.

### Week 3: a real language model, plus the Python rebuild

5. **Mini language model lab** (3 days). Paste any text (a story, cricket commentary), train a
   tiny character-level model in the browser for 30 seconds, and generate from it. This turns
   "next-word prediction" from a diagram into an experience.
6. **Python Foundations 1.3 and 1.4** in the dense format: functions (with a call-stack visual)
   and strings (2 days).

### Week 4: pilot with real students

7. **Python 1.5 and 1.6**: lists and dictionaries (a memory visual for both), 2 days.
8. **Run a 2-week pilot** with 5–10 of your students, starting at the end of week 4:
   AI for Everyone plus Python 1.1–1.6. Read the Content health page twice a week and rewrite
   the worst cards.

### Decisions only you can make (not in the 4 weeks unless you say so)

- **AI tutor ("Ask Bit"):** an AI that gives hints, never answers, for signed-in paid
  students. It costs per message and needs a monthly budget cap. The evidence for AI tutors is
  mixed (Khanmigo above), so build it only after the pilot shows where students get stuck.
- **Hindi:** AI for Everyone in Hindi would widen reach in India more than any other single
  change.
- **Certificates:** a verifiable completion page for paid students (portfolio plus parent
  trust).

## What "best" would take (beyond 4 weeks)

All of: dense lessons everywhere (the 6-month content plan), real models in every module,
an AI-literacy track in two languages, a project gallery with teacher-reviewed work, and,
above all, **published learning results from real students**. The last one is what makes a
learning site credible, and only the pilot can start it.
