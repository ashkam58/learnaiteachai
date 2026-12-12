# Dense, interactive lessons: the plan

Written 12 Dec 2026, after building the pilot (Python Foundations lessons 1.1 and 1.2).

## 1. The Python book: Think Python, 3rd edition

**Pick: *Think Python* (3rd ed., Allen B. Downey, O'Reilly 2024), free to read at
<https://allendowney.github.io/ThinkPython/>.**

Why it fits LearnFun better than the alternatives:

| Book | Good at | Why it isn't the spine |
|---|---|---|
| **Think Python 3e** | Starts from zero, short chapters, teaches *thinking* and debugging, every chapter has exercises, modern Python 3, free online so learners can read deeper at no cost | (chosen) |
| Python Crash Course 3e (Matthes) | Projects, very practical | Paid only; the first half is a plain syntax tour, the second half is games/web we don't teach |
| Automate the Boring Stuff 3e (Sweigart) | Real-world scripts | Office automation, not a path to data and AI |
| Python for Kids 2e (Briggs) | Ages 10+, friendly | Stops before the data structures AI work needs |
| Fluent Python 2e (Ramalho) | Deep, for working developers | Far too advanced as a first book; we use its ideas for the "Pro" cards |

The PDFs you have (Miller, Goodrich, Klein, Müller, Zheng, Brownlee) start *after* Python
basics, so none of them can be the foundation. Think Python fills exactly that gap, and its
order (variables → functions → conditionals → iteration → strings → lists → dicts → tuples →
files → classes) is the order our Module 1 already follows.

**Licence, important:** Think Python's *text* is CC BY-NC-SA 4.0 (no commercial use); its *code*
is MIT. LearnFun is a commercial site, so we never copy its wording or exercises. We follow
its topic order, write our own explanations and questions, and link to each chapter for
deeper reading. Ideas and topic order aren't copyrightable; the text is.

It is now on the [book map](/roadmap/books) with all 19 chapters, and every Module 1 lesson
links to the matching chapter.

## 2. "Can a kid and an experienced developer learn from the same lesson?"

Partly, and the honest answer shaped the design:

- **What everyone shares:** the intuition. A 12-year-old and a Java developer both benefit from
  watching `b = a` point a second name at the same value, or from dragging slice handles.
  Brilliant uses the same lesson for everyone for this reason.
- **What differs:** pace, depth and how much typing they can handle. So every step lesson has
  three **paths** (stored per learner, switchable any time):
  - **Explorer** (new to coding, 10–13): skips the trickier cards (truthiness, list
    comprehensions) and all Pro cards, gets a picture-first card where one helps, and the drill
    starts easier.
  - **Builder** (teens and beginners, the default): the core cards.
  - **Engineer** (already code): Pro cards on top (tuple unpacking, Unicode `len`, chained
    comparisons, `enumerate`/`zip`, strong vs dynamic typing), and the drill starts harder.
- **Test out:** anyone can take a part's 3-question skills check first. Pass it (2 of 3) and
  the part is marked done. An experienced developer can finish a lesson in 3 minutes, so
  they don't sit through things they already know.
- **What we don't claim:** children under about 11 are better served by the Season 1 labs
  (no typing) than by Python syntax. Module 1 says "12+ and adults" for a reason.

## 3. What a "dense" lesson is (the standard every rebuilt lesson must meet)

Brilliant-style means **short parts, and you DO something on nearly every card**.

| Piece | Per lesson | Notes |
|---|---|---|
| Parts | 3–4, each 6–8 minutes | One idea per part, with its own goal line |
| Interactive cards | 6–9 per part (about 25–30 per lesson) | At least 75% must ask the learner to act; enforced by a test |
| Card types | at least 5 different ones | Predict output, choose, fill the gap, Parsons (build the program), find the bug, sort by dragging, explore a visual to a goal, step through real Python, write real Python |
| Skills check | 3 questions per part, one try each | Pass 2 of 3 to complete the part |
| Visuals | 1–3 per lesson | Live, draggable, animated, driven by the same logic the tests check |
| Write real Python | 1 card inside the lesson + the full "Code it" exercise | Runs in the browser, auto-checked |
| Drill | 6–8 question generators | New numbers every round; misses return after 1, 3, 7 and 21 days |
| Cheat sheet, quiz, Teach Bit | kept | Revision, completion and explaining back |

Quality rule: **every program a card shows is run through real Python by the tests**:
predicted outputs, "what does this print" choices, filled-in gaps, Parsons orders, step-through
recordings and 40 seeds of every drill generator. Today that's 690 programs, all passing.

## 4. The pilot (done)

| | 1.1 Values, variables and types | 1.2 Decisions and loops |
|---|---|---|
| Parts | 4 (names, types, // and %, strings) | 3 (if/elif, for/range, while) |
| Learning cards | 31 | 21 |
| Skills-check questions | 12 | 9 |
| Visuals | name-tag arrows, sharing sweets (// %), slice handles | if/elif branch tracer, range hops, step-through |
| Drill generators | 8 | 8 |
| Replaces | the old single playground widget | the old single playground widget |
| Kept | example, typing, coding exercise, quiz, Teach Bit | the same |

Engine pieces built once, reused by every future lesson: the step player (paths, test out,
progress saved on the device, resume where you left off, focus mode), 10 card types, the
visual kit, real-Python traces, the drill engine and the verification test.

## 5. Effort and timeline

Now that the engine exists, the cost of a lesson is mostly writing and checking content:

| Lesson type | My build | Your review | Elapsed |
|---|---|---|---|
| Uses existing visuals | 3–4 hours | 1–2 hours (play it through on a phone, flag anything confusing) | about 1 day |
| Needs a new visual (e.g. call stack, list memory, DataFrame grid) | 6–8 hours | 1–2 hours | about 2 days |

At a sustainable **3 lessons a week**:

| Phase | Lessons | New visuals needed | Weeks |
|---|---|---|---|
| 1. Python Foundations (Think Python ch. 3–18) | 10 (4 rebuilt + 6 split out: strings, tuples, text project, inheritance, extras, files) | call stack, list/dict memory, object diagram | 3 |
| **Checkpoint: 2 weeks with real students** (see §6) | | | 2 |
| 2. Algorithms and data structures (M2) | 10 | sorting bars, stack/queue, linked-list pointers, recursion tree, BST, graph BFS, hash table | 4 |
| 3. Data analysis: NumPy, pandas, Matplotlib (M3) | 8 | array grid and broadcasting, DataFrame filter/groupby | 3 |
| 4. Data preparation and features (M4, M5) | 14 | many widgets exist already | 4 |
| 5. Machine learning (M6) | 13 | labs exist; model-boundary visuals | 4 |
| 6. LLMs and AI engineering (M7) | 7 | tokens, embeddings, attention exist in part | 2 |
| 7. The 17 planned lessons from the book map | 17 | some | 5 |
| **Total** | **about 80** | | **about 27 weeks (6 months)** |

Faster is possible (4–5 lessons a week) if reviews come back within a day. The real
bottleneck is review, not building: a lesson nobody has played through on a phone shouldn't
ship.

## 6. How we'll know it's working (and not just burning tokens)

Before Phase 2, put the two pilot lessons plus the rest of Module 1 in front of 5–10 real
students for two weeks and look at:

- **Part completion:** what share of students who start a part finish it. Below 60% means the
  part is too long or too hard.
- **Skills-check pass rate:** first-try passes per part. If a card everyone gets wrong sits
  right before the check, rewrite that card.
- **Hardest cards:** every attempt by a signed-in student is already recorded (the teacher
  dashboard sees each answer). Sort cards by how often they're answered wrong.
- **Retention:** drill accuracy on review questions 7 days later. This is the number that
  says whether people actually learned.
- **Parents' and students' words:** use the "Ask a teacher" inbox and the live classes.

If completion and retention look good, scale up. If not, fix the format before building 70
more lessons in it.

## 7. Risks

- **Review bandwidth.** About 80 lessons × 1–2 hours of review is a real commitment. Book it
  weekly.
- **Slow phones.** Python (Pyodide, about 12 MB) loads once per device. Cards that run real
  Python warm it up in the background when their part opens; every other card works
  without it.
- **Copyright.** Write original text; link to the books, never paste from them.
- **Over-promising.** A lesson here is an interactive introduction plus practice. The books
  and the live classes still go deeper, and the site says so.
