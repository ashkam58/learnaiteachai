import type { StepLesson, Visual } from "./types";

/** Lemons and oranges by size: the simplest "learn a rule from examples". */
const FRUIT: Extract<Visual, { kind: "threshold" }> = {
  kind: "threshold",
  feature: "size (mm)",
  labels: ["lemon", "orange"],
  items: [
    { v: 48, y: 0 }, { v: 52, y: 0 }, { v: 55, y: 0 }, { v: 58, y: 0 }, { v: 61, y: 0 },
    { v: 66, y: 1 }, { v: 70, y: 1 }, { v: 73, y: 1 }, { v: 77, y: 1 }, { v: 82, y: 1 },
  ],
  value: 45,
  min: 40,
  max: 90,
};

/** Mango photos: daylight photos are brighter than evening ones, for ripe and unripe alike. */
const DAY = [
  { v: 22, y: 0 as const, g: 0 }, { v: 30, y: 0 as const, g: 0 }, { v: 36, y: 0 as const, g: 0 }, { v: 41, y: 0 as const, g: 0 }, { v: 45, y: 0 as const, g: 0 },
  { v: 56, y: 1 as const, g: 0 }, { v: 62, y: 1 as const, g: 0 }, { v: 68, y: 1 as const, g: 0 }, { v: 74, y: 1 as const, g: 0 }, { v: 80, y: 1 as const, g: 0 },
];
const EVENING = [
  { v: 8, y: 0 as const, g: 1 }, { v: 14, y: 0 as const, g: 1 }, { v: 19, y: 0 as const, g: 1 }, { v: 24, y: 0 as const, g: 1 },
  { v: 33, y: 1 as const, g: 1 }, { v: 38, y: 1 as const, g: 1 }, { v: 44, y: 1 as const, g: 1 }, { v: 51, y: 1 as const, g: 1 },
];
const MANGO = { kind: "threshold" as const, feature: "brightness", labels: ["unripe", "ripe"] as [string, string], min: 0, max: 90 };

/** Next-word chooser: the most likely words make a fluent sentence that is false. Probabilities are illustrative. */
const MARS = "The first person to walk on Mars was";
const NEXT: Extract<Visual, { kind: "nextword" }> = {
  kind: "nextword",
  start: MARS,
  next: {
    [MARS]: [
      { w: "Neil", p: 0.41 },
      { w: "an", p: 0.19 },
      { w: "Commander", p: 0.1 },
      { w: "nobody", p: 0.07 },
      { w: "Yuri", p: 0.06 },
    ],
    [`${MARS} Neil`]: [{ w: "Armstrong", p: 0.93 }],
    [`${MARS} Neil Armstrong`]: [
      { w: "in 1969.", p: 0.52 },
      { w: "on 20 July.", p: 0.21 },
      { w: "of course.", p: 0.09 },
    ],
    [`${MARS} an`]: [
      { w: "astronaut", p: 0.66 },
      { w: "American", p: 0.18 },
    ],
    [`${MARS} an astronaut`]: [
      { w: "from NASA.", p: 0.48 },
      { w: "in 2031.", p: 0.22 },
    ],
    [`${MARS} an American`]: [{ w: "astronaut.", p: 0.8 }],
    [`${MARS} Commander`]: [{ w: "Lee, in 2035.", p: 0.7 }],
    [`${MARS} nobody`]: [{ w: "yet: no person has been to Mars.", p: 0.88 }],
    [`${MARS} Yuri`]: [{ w: "Gagarin.", p: 0.9 }],
  },
};

export const whatIsAiSteps: StepLesson = {
  lesson: "what-is-ai",
  parts: [
    {
      id: "rules-or-learning",
      title: "Rules or learning?",
      minutes: 6,
      goal: "Tell apart a program that follows rules from one that learned from examples.",
      steps: [
        {
          id: "ai-or-not",
          kind: "sort",
          title: "AI or plain rules?",
          q: "Some of these learned from data; some just follow rules a person wrote. Drag each one into a box.",
          plain: true,
          miss: "Could a person write the exact rule down in one sentence? Then it follows fixed rules.",
          buckets: ["Learned from data (AI)", "Follows fixed rules"],
          items: [
            { t: "Face unlock on a phone", b: 0 },
            { t: "A calculator adding 7 + 5", b: 1 },
            { t: "The spam filter in your email", b: 0 },
            { t: "A microwave timer", b: 1 },
            { t: "A video app choosing what to show next", b: 0 },
            { t: "A traffic light on a fixed timer", b: 1 },
            { t: "Voice typing on a phone", b: 0 },
            { t: "A lift going to the floor you pressed", b: 1 },
          ],
          explain: "If a person could write down the exact rule (add the numbers, stop after 30 seconds), it's an ordinary program. Face unlock, spam filters, recommendations and voice typing learned their rules from huge numbers of examples.",
        },
        {
          id: "fan-rule",
          kind: "choice",
          q: "A programmer writes: \"if the temperature is above 30, switch the fan on\". Is that AI?",
          options: [
            { t: "No: a person wrote the rule", ok: true },
            { t: "Yes: it makes a decision by itself", why: "Making a decision isn't enough. The rule came from the programmer, not from data." },
            { t: "Yes: it uses a sensor", why: "Sensors collect data, but nothing here learns from it." },
          ],
          explain: "AI (machine learning) is when the computer works out the rule from examples. A fixed rule, however clever, is an ordinary program.",
        },
        {
          id: "storybook",
          kind: "read",
          lens: ["explorer"],
          title: "Learning like you do",
          text: "Nobody gave you a rule for telling cats from dogs. You saw lots of them, and someone told you which was which. Machine learning works the same way: **lots of labelled examples**, then the computer finds the pattern.",
        },
        {
          id: "learn-the-rule",
          kind: "explore",
          title: "Be the machine",
          q: "Someone sorted 10 fruits for you. Slide the line to learn a rule: everything right of the line is called an orange. Get zero mistakes.",
          visual: FRUIT,
          goal: { kind: "threshold", maxMistakes: 0 },
          explain: "You just did what a learning machine does: try a rule, count the mistakes on labelled examples, adjust, repeat. Any line between 62 and 66 mm works. Nobody told you the number: the examples did.",
        },
        {
          id: "what-it-needed",
          kind: "choice",
          q: "What did you need to find that rule?",
          options: [
            { t: "Examples someone had already labelled", ok: true },
            { t: "A faster computer", why: "Speed helps with huge datasets, but without labelled examples there is nothing to learn from." },
            { t: "The internet", why: "Ten labelled fruits were enough here. What matters is labelled examples of the thing you want to learn." },
          ],
          explain: "Labelled examples are the fuel of machine learning. Their quality decides how good the model can be.",
        },
        {
          id: "workflow",
          kind: "order",
          plain: true,
          q: "Put the steps of making a learning model in order. Tap them one by one.",
          lines: ["Collect examples", "Label them (lemon or orange)", "Train: find the rule with the fewest mistakes", "Test it on fruit it hasn't seen", "Use it, and keep checking it"],
          explain: "Testing on new examples matters: a rule can be perfect on the fruit it learned from and still fail on new fruit.",
        },
        {
          id: "pro-logistic",
          kind: "choice",
          pro: true,
          lens: ["engineer"],
          title: "Pro: the same idea, scaled up",
          q: "Logistic regression with many features learns a weighted sum, then compares it with a threshold. How does that relate to the slider you just moved?",
          options: [
            { t: "It's the same rule, with many features combined into one score first", ok: true },
            { t: "It's unrelated: logistic regression doesn't use thresholds", why: "It outputs a probability, and you still pick a cut-off (often 0.5) to decide the class." },
            { t: "It only works with one feature", why: "The point of the weighted sum is to combine many features into one score." },
          ],
          explain: "One feature with a cut-off is a one-dimensional linear classifier. Add features and learned weights and you have logistic regression; stack many of them with non-linear steps and you have a neural network (Module 6).",
        },
      ],
      check: [
        {
          id: "c1",
          kind: "choice",
          q: "Which one learned from data?",
          options: [{ t: "A photo app that finds faces", ok: true }, { t: "An alarm clock set for 7:00", why: "Someone set that rule." }, { t: "A ticket machine that adds up prices", why: "Adding prices follows a fixed rule." }],
          explain: "Finding faces is learned from many labelled photos.",
        },
        {
          id: "c2",
          kind: "choice",
          q: "Why test a model on examples it has never seen?",
          options: [{ t: "To check it works on new data, not just the examples it learned from", ok: true }, { t: "To make it learn faster", why: "Testing doesn't teach the model anything; it measures it." }, { t: "Because old examples are wrong", why: "They aren't wrong; the model has just already seen them." }],
          explain: "Being right on its own training examples proves little. New examples show whether it really learned the pattern.",
        },
        {
          id: "c3",
          kind: "choice",
          q: "Which is the best description of machine learning?",
          options: [{ t: "The computer finds a rule from labelled examples", ok: true }, { t: "A person types every rule into the computer", why: "That's ordinary programming." }, { t: "The computer copies answers from the internet", why: "It learns patterns; it doesn't look up each answer." }],
          explain: "Examples in, rule out.",
        },
      ],
    },
    {
      id: "can-and-cant",
      title: "What AI can and can't do",
      minutes: 6,
      goal: "Predict where an AI will do well and where it will fail.",
      steps: [
        {
          id: "cat-in-snow",
          kind: "choice",
          q: "A cat detector learned from thousands of photos of cats indoors. Now it sees a cat in the snow. What's most likely?",
          options: [
            { t: "It may get it wrong: snowy photos look unlike anything it learned from", ok: true },
            { t: "It will be right: a cat is a cat", why: "To you, yes. The model only knows the patterns in its photos, and white snowy backgrounds weren't among them." },
            { t: "It will ask a person for help", why: "Most models just give their best guess, even when the input is unlike anything they've seen." },
          ],
          explain: "Models are strongest on data like their training data. Unusual lighting, places, accents or ages are where they slip, which is why testers try exactly those.",
        },
        {
          id: "good-at",
          kind: "sort",
          q: "Sort these into what today's AI is good at and what it isn't.",
          plain: true,
          miss: "AI is strong at narrow, pattern-heavy tasks with lots of examples, and weak at truth and common sense.",
          buckets: ["Usually good at", "Not good at"],
          items: [
            { t: "Spotting patterns in millions of photos", b: 0 },
            { t: "Knowing whether a fact is true without checking", b: 1 },
            { t: "Translating between common languages", b: 0 },
            { t: "Handling situations unlike its training data", b: 1 },
            { t: "Doing the same task quickly, all day", b: 0 },
            { t: "Common sense about the real world", b: 1 },
          ],
          explain: "AI shines at narrow, pattern-heavy tasks with lots of examples. It struggles with truth, common sense and anything far from its data.",
        },
        {
          id: "false-claim",
          kind: "bug",
          plain: true,
          q: "One of these statements about AI is false. Tap it.",
          code: "AI learns patterns from examples.\nPeople choose the data an AI learns from.\nAn AI is always right, because computers don't make mistakes.\nMore varied data usually helps an AI work for more people.",
          line: 3,
          explain: "Computers do arithmetic without slips, but a model can learn the wrong pattern, or meet a situation its data never covered. Then it's confidently wrong.",
        },
        {
          id: "understand",
          kind: "choice",
          q: "When a chatbot answers your question, what is it doing?",
          options: [
            { t: "Predicting likely words from patterns in text it learned from", ok: true },
            { t: "Looking up the answer in a perfect database of facts", why: "There's no fact database behind a plain chatbot, which is why it can be wrong (next lesson)." },
            { t: "Thinking about your question exactly like a person", why: "People still argue about what, if anything, these models understand, but they work very differently from a human brain." },
          ],
          explain: "That's the key to the next lesson: likely words are not always true words.",
        },
        {
          id: "narrow",
          kind: "choice",
          q: "A chess AI can beat world champions. Can it plan your birthday party?",
          options: [
            { t: "No: it only learned chess", ok: true },
            { t: "Yes: it's very intelligent", why: "Its skill is narrow. Outside chess, it knows nothing." },
          ],
          explain: "Almost all AI today is narrow: brilliant at one task, useless at others. Even chatbots that seem to do everything are one skill, predicting text, used in many ways.",
        },
      ],
      check: [
        {
          id: "c1",
          kind: "choice",
          q: "A voice assistant learned mostly from adults' voices. Who might it understand less well?",
          options: [{ t: "Young children", ok: true }, { t: "The adults it learned from", why: "Those are exactly the voices it learned." }, { t: "Nobody: voices are all the same to a computer", why: "Children's voices are higher and they speak differently, which the model saw little of." }],
          explain: "Groups that are rare in the training data get more mistakes.",
        },
        {
          id: "c2",
          kind: "choice",
          q: "Which is true about today's AI?",
          options: [{ t: "It can be confidently wrong", ok: true }, { t: "It's always right", why: "No model is always right." }, { t: "It has feelings", why: "There's no evidence today's AI has feelings; it computes predictions." }],
          explain: "Confident and wrong is the combination to watch for.",
        },
        {
          id: "c3",
          kind: "choice",
          q: "What makes an AI work well in a new situation?",
          options: [{ t: "Training data that included situations like it", ok: true }, { t: "A louder speaker", why: "Hardware doesn't change what it learned." }, { t: "Asking it nicely", why: "Politeness doesn't add missing data." }],
          explain: "Coverage of the data is what counts.",
        },
      ],
    },
  ],
};

export const chatbotsSteps: StepLesson = {
  lesson: "why-chatbots-make-things-up",
  parts: [
    {
      id: "next-word",
      title: "Predicting the next word",
      minutes: 7,
      goal: "Explain how a chatbot writes, one likely word at a time.",
      steps: [
        {
          id: "twinkle",
          kind: "choice",
          title: "You're a language model too",
          q: "Finish this: \"Twinkle, twinkle, little …\"",
          options: [{ t: "star", ok: true }, { t: "car", why: "It rhymes, but you've heard \"star\" after those words many times." }, { t: "banana", why: "Possible, but very unlikely after those words." }],
          explain: "You predicted the most likely next word from patterns you've heard before. A chatbot does the same thing, one word at a time, using patterns from an enormous amount of text.",
        },
        {
          id: "mars",
          kind: "explore",
          title: "Watch a model write",
          q: "Here's a model finishing a sentence. Pick the most likely word each time (or press the blue button) until the answer ends.",
          visual: NEXT,
          goal: { kind: "nextword", text: `${MARS} Neil Armstrong in 1969.` },
          explain: "Each word was the most likely one. The sentence sounds confident and fluent.",
        },
        {
          id: "is-it-true",
          kind: "choice",
          q: "So, is it true that Neil Armstrong walked on Mars in 1969?",
          options: [
            { t: "No. Nobody has walked on Mars; Armstrong walked on the Moon in 1969", ok: true },
            { t: "Yes, the model said so", why: "Armstrong walked on the Moon. No person has been to Mars." },
          ],
          explain: "The model has seen \"the first person to walk on the Moon was Neil Armstrong in 1969\" thousands of times, so those words are likely after a similar question. Likely words, false answer: a **hallucination**.",
        },
        {
          id: "what-p-means",
          kind: "choice",
          q: "What did the percentages next to each word measure?",
          options: [
            { t: "How likely the word is to come next in text like the model learned from", ok: true },
            { t: "How likely the sentence is to be true", why: "There's no truth score. \"nobody\" was the true answer, and it got only 7%." },
            { t: "How many websites agree", why: "The model doesn't count websites when it answers; it uses patterns it learned earlier." },
          ],
          explain: "The true answer, \"nobody\", was possible but unlikely, because sentences about first walkers usually end with a name.",
        },
        {
          id: "trust-or-check",
          kind: "sort",
          q: "Which answers can you use as they are, and which must you check first?",
          plain: true,
          miss: "Is there one right answer that could be wrong, like a fact, number, quote, health or money?",
          buckets: ["Fine as a draft or idea", "Check before you trust it"],
          items: [
            { t: "A poem about the monsoon", b: 0 },
            { t: "How much medicine to take", b: 1 },
            { t: "Five ideas for a science-fair project", b: 0 },
            { t: "Who won a particular cricket final", b: 1 },
            { t: "A quote from a famous person for your essay", b: 1 },
            { t: "A friendlier way to word a message", b: 0 },
          ],
          explain: "Ideas, drafts and wording have no single right answer to get wrong. Facts, numbers, quotes, health and money need checking, every time.",
        },
        {
          id: "pro-temperature",
          kind: "choice",
          pro: true,
          lens: ["engineer"],
          title: "Pro: does temperature 0 fix it?",
          q: "At temperature 0 a model always takes its most likely token. Does that stop hallucinations?",
          options: [
            { t: "No: the most likely continuation can itself be false, as here", ok: true },
            { t: "Yes: randomness is what causes made-up facts", why: "Sampling adds variety, but this false answer came from always picking the top word." },
          ],
          explain: "Greedy decoding makes output repeatable, not true. Grounding (retrieval with citations), tools and verification reduce hallucinations; decoding settings mostly trade variety against repetition (Module 7).",
        },
      ],
      check: [
        {
          id: "c1",
          kind: "choice",
          q: "How does a chatbot write its answer?",
          options: [{ t: "It predicts a likely next word, adds it, and repeats", ok: true }, { t: "It copies a whole answer from one website", why: "It builds the answer word by word from learned patterns." }, { t: "A person types it very fast", why: "No person is involved when it answers." }],
          explain: "One likely word at a time.",
        },
        {
          id: "c2",
          kind: "choice",
          q: "What's a hallucination?",
          options: [{ t: "A fluent, confident answer that isn't true", ok: true }, { t: "When the chatbot crashes", why: "Crashing is a different problem." }, { t: "When it answers in a funny voice", why: "That's just style." }],
          explain: "Confident and false.",
        },
        {
          id: "c3",
          kind: "choice",
          q: "Which request needs checking most?",
          options: [{ t: "The year a law was passed", ok: true }, { t: "A name for your pet goldfish", why: "Any name you like is fine." }, { t: "A joke about maths", why: "It might not be funny, but it can't be false." }],
          explain: "Exact facts like dates are where made-up answers hide.",
        },
      ],
    },
    {
      id: "catch-it",
      title: "Catching made-up answers",
      minutes: 6,
      goal: "Find and fix made-up facts before you use an AI answer.",
      steps: [
        {
          id: "taj",
          kind: "bug",
          plain: true,
          title: "Spot the made-up fact",
          q: "A chatbot was asked about the Taj Mahal. One sentence is made up. Tap it.",
          code: "The Taj Mahal is in Agra, in Uttar Pradesh, India.\nThe Mughal emperor Shah Jahan had it built.\nIt was designed by the scientist Isaac Newton.\nIt is a tomb in memory of his wife, Mumtaz Mahal.\nIt is a UNESCO World Heritage Site.",
          line: 3,
          explain: "Isaac Newton was an English scientist with nothing to do with the Taj Mahal. A made-up fact often sits among true ones and sounds just as confident, which is why it's easy to miss.",
        },
        {
          id: "fact-check",
          kind: "order",
          plain: true,
          q: "Put the steps for checking a chatbot answer in order.",
          lines: ["Spot the claims that are facts: names, dates, numbers, quotes", "Check each one in a trusted source, like a textbook or an official site", "Fix or remove anything that doesn't match"],
          explain: "You don't need to check the wording or the ideas, just the facts. That's usually a few minutes of work.",
        },
        {
          id: "quote",
          kind: "choice",
          q: "Your friend's essay uses a quote a chatbot gave them, with a book title and page number. What should they do?",
          options: [
            { t: "Find the quote in the book or a reliable source before using it", ok: true },
            { t: "Use it: the page number shows it's real", why: "Chatbots can invent exact-looking titles, page numbers and quotes." },
            { t: "Ask the chatbot \"are you sure?\"", why: "It may say yes, or apologise and invent a different quote. Check outside the chatbot." },
          ],
          explain: "Exact-looking details make made-up answers more convincing, not more true.",
        },
        {
          id: "grounding",
          kind: "choice",
          q: "You paste your science chapter into the chatbot and ask questions about it. Why are made-up answers now less likely?",
          options: [
            { t: "It can take the facts from your text instead of guessing from patterns", ok: true },
            { t: "Pasting text makes the model smarter for ever", why: "It only uses your text for this conversation." },
            { t: "It can't make mistakes any more", why: "Less likely, not impossible. It can still misread the text." },
          ],
          explain: "Giving the model a source to work from is called grounding; with a search step it's called retrieval-augmented generation (RAG, Module 7). Still check anything important.",
        },
        {
          id: "honest-use",
          kind: "choice",
          q: "Which is an honest way to use a chatbot for homework?",
          options: [
            { t: "Ask it to explain an idea, then write the answer in your own words", ok: true },
            { t: "Copy its answer and hand it in as your own", why: "That's not your work, and it may contain made-up facts." },
            { t: "Never use it at all", why: "That's a fine choice, but using it to understand, then doing the work yourself, is honest too (follow your school's rules)." },
          ],
          explain: "Use AI like a tutor, not a ghost-writer. Your school's rules come first.",
        },
      ],
      check: [
        {
          id: "c1",
          kind: "choice",
          q: "A chatbot's answer has five sentences and you need it for a report. What do you check?",
          options: [{ t: "Every fact: names, dates, numbers and quotes", ok: true }, { t: "Only the first sentence", why: "Made-up facts can appear anywhere." }, { t: "Nothing, if it sounds confident", why: "Confidence tells you nothing about truth." }],
          explain: "Check the facts, wherever they are.",
        },
        {
          id: "c2",
          kind: "choice",
          q: "Which makes made-up answers less likely?",
          options: [{ t: "Giving the chatbot a trusted document to answer from", ok: true }, { t: "Typing your question in capital letters", why: "Capitals don't change what it knows." }, { t: "Asking the same question again and again", why: "It may give different answers, but not more true ones." }],
          explain: "Grounding the answer in a source helps most.",
        },
        {
          id: "c3",
          kind: "choice",
          q: "Why do made-up facts slip past people?",
          options: [{ t: "They sound as fluent and confident as the true ones", ok: true }, { t: "They are always in red", why: "Nothing marks them out; that's the problem." }, { t: "They only appear in long answers", why: "Even a one-line answer can be made up." }],
          explain: "Fluency hides falseness.",
        },
      ],
    },
  ],
};

export const biasSteps: StepLesson = {
  lesson: "bias-comes-from-data",
  parts: [
    {
      id: "mango-sorter",
      title: "The mango sorter",
      minutes: 8,
      goal: "See how narrow training data makes a model fail for some cases.",
      steps: [
        {
          id: "train-day",
          kind: "explore",
          title: "Train it on daylight photos",
          q: "A farm wants a ripe-mango detector. Ripe mangoes look brighter in photos. Train it on daylight photos: slide the line until there are no mistakes.",
          visual: { ...MANGO, items: DAY, value: 20 },
          goal: { kind: "threshold", maxMistakes: 0 },
          explain: "A brightness of about 50 or more means ripe, in daylight. The model is perfect on its training photos.",
        },
        {
          id: "evening",
          kind: "read",
          title: "Now it meets evening photos",
          text: "The farm starts using the model in the evening too. Here is the **same rule** (ripe if brightness ≥ 50) on daylight photos and on evening photos. Evening photos are darker, for ripe and unripe mangoes alike.",
          visual: { ...MANGO, items: [...DAY, ...EVENING], groups: ["Daylight photos", "Evening photos"], value: 50, locked: true },
        },
        {
          id: "who-wrong",
          kind: "choice",
          q: "Which mangoes does the model get wrong?",
          options: [
            { t: "Ripe mangoes photographed in the evening", ok: true },
            { t: "Unripe mangoes in daylight", why: "Look at the daylight row: zero mistakes." },
            { t: "None: it was perfect in training", why: "Perfect on training data, but 3 wrong out of 8 in the evening." },
          ],
          explain: "Ripe evening mangoes are dark, like unripe daylight ones, so they're called unripe. The model is unfair to evening photos, and nobody programmed that: it came from the data.",
        },
        {
          id: "whose-fault",
          kind: "choice",
          q: "What caused the mistakes?",
          options: [
            { t: "The training data had no evening photos", ok: true },
            { t: "The computer is broken", why: "It does exactly what it learned. The lesson was just too narrow." },
            { t: "Evening mangoes are worse mangoes", why: "They're the same mangoes, in different light." },
          ],
          explain: "This is bias from data: the model works worse for a group the data left out.",
        },
        {
          id: "train-both",
          kind: "explore",
          title: "Retrain with both",
          q: "Now train on both kinds of photo. Find a line where each group has at most 2 mistakes.",
          visual: { ...MANGO, items: [...DAY, ...EVENING], groups: ["Daylight photos", "Evening photos"], value: 50 },
          goal: { kind: "threshold", maxMistakes: 2, perGroup: true },
          explain: "A line from 37 to 44 shares the mistakes fairly, but no single line gets both groups perfect. Fairer data helped; a better clue (say, colour measured next to a white card) would help more.",
        },
        {
          id: "better-fix",
          kind: "choice",
          q: "What would fix the sorter best?",
          options: [
            { t: "More evening photos, plus a clue that doesn't depend on the light", ok: true },
            { t: "Only sort mangoes in daylight and ignore the rest", why: "That hides the problem; the farm still needs evening sorting." },
            { t: "Train longer on the same daylight photos", why: "More of the same data can't teach it about evening light." },
          ],
          explain: "Two fixes: data that covers every situation, and features that measure the real thing (ripeness), not a stand-in (brightness).",
        },
        {
          id: "pro-tradeoff",
          kind: "choice",
          pro: true,
          lens: ["engineer"],
          title: "Pro: fairness measures can conflict",
          q: "Can a classifier always have equal false-positive rates, equal false-negative rates and equal precision for every group at once?",
          options: [
            { t: "Not when the groups' base rates differ, except in special cases", ok: true },
            { t: "Yes, with enough data", why: "It's a mathematical conflict, not a data shortage (Kleinberg et al. 2016; Chouldechova 2017)." },
          ],
          explain: "When groups have different base rates, these fairness criteria can't all hold except in degenerate cases, so teams must choose which errors matter most, with the people affected.",
        },
      ],
      check: [
        {
          id: "c1",
          kind: "choice",
          q: "A model learned only from daytime photos. Where will it make most mistakes?",
          options: [{ t: "On night-time photos", ok: true }, { t: "On daytime photos", why: "That's what it learned from." }, { t: "Nowhere", why: "Narrow data means weaker results outside it." }],
          explain: "Mistakes gather where the data was missing.",
        },
        {
          id: "c2",
          kind: "choice",
          q: "Where does this kind of bias usually come from?",
          options: [{ t: "The data the model learned from", ok: true }, { t: "The computer's opinions", why: "It has no opinions; it copies patterns." }, { t: "Random bad luck", why: "It's systematic: the same group keeps getting it wrong." }],
          explain: "Models copy their data, gaps included.",
        },
        {
          id: "c3",
          kind: "choice",
          q: "Training longer on the same narrow data will…",
          options: [{ t: "Not fix the gap", ok: true }, { t: "Fix the gap", why: "The missing situations still aren't in the data." }],
          explain: "The missing cases have to be added.",
        },
      ],
    },
    {
      id: "real-world",
      title: "Bias in the real world",
      minutes: 7,
      goal: "Check a model for fairness, and know why overall accuracy isn't enough.",
      steps: [
        {
          id: "overall",
          kind: "choice",
          title: "The 95% trap",
          q: "A test has 90 photos from group A (all correct) and 10 from group B (only 5 correct). What is the overall accuracy?",
          options: [
            { t: "95%", ok: true },
            { t: "75%", why: "That's the average of 100% and 50%, but there are far more A photos than B photos." },
            { t: "50%", why: "That's group B's accuracy alone." },
          ],
          explain: "95 right out of 100 is 95%. It looks great, and it hides that group B gets a coin-flip. Always split results by group.",
        },
        {
          id: "gender-shades",
          kind: "read",
          title: "It happened for real",
          text: "In 2018, researchers Joy Buolamwini and Timnit Gebru tested commercial face-analysis systems (the **Gender Shades** study). Error rates were **up to 34.7%** for darker-skinned women and **at most 0.8%** for lighter-skinned men. The datasets these systems were commonly measured on had far fewer darker-skinned faces.",
        },
        {
          id: "gs-why",
          kind: "choice",
          q: "Why would the systems do so much worse for darker-skinned women?",
          options: [
            { t: "Their faces were under-represented in the data used to build and test the systems", ok: true },
            { t: "Their faces are harder to see", why: "People recognise faces of every skin tone. The gap came from the data, not the faces." },
            { t: "The programmers chose to make it worse", why: "No one needs to intend it: narrow data does it on its own, which is why checking matters." },
          ],
          explain: "Exactly the mango problem, with people. After the study, several companies improved their systems, showing that measuring per group leads to fixes.",
        },
        {
          id: "could-cause",
          kind: "sort",
          q: "Which of these could make an AI unfair?",
          plain: true,
          miss: "Does it leave people out of the data, or copy unfair past decisions? Or does it check and include more people?",
          buckets: ["Could cause bias", "Helps prevent it"],
          items: [
            { t: "Training a voice assistant mostly on one accent", b: 0 },
            { t: "Learning from past hiring decisions that favoured one group", b: 0 },
            { t: "Testing on people of all ages before launch", b: 1 },
            { t: "Collecting photos from many countries", b: 1 },
            { t: "Labels written by one person with strong opinions", b: 0 },
            { t: "Checking mistakes separately for each group", b: 1 },
          ],
          explain: "Bias can come from who is in the data, from past unfair decisions the model copies, and from the labels. Varied data and per-group testing catch it.",
        },
        {
          id: "who-checks",
          kind: "choice",
          q: "Who should check an AI for bias?",
          options: [
            { t: "The team that builds it, together with people from the groups it affects", ok: true },
            { t: "Nobody: computers are neutral", why: "Models copy their data, so they're only as neutral as the data." },
            { t: "Only the users, after it's launched", why: "By then people may already have been treated unfairly. Check before launch, and keep checking after." },
          ],
          explain: "People affected by a system notice problems builders miss. That's why diverse teams and outside testing matter.",
        },
      ],
      check: [
        {
          id: "c1",
          kind: "choice",
          q: "A model is 92% accurate overall. Is that enough to call it fair?",
          options: [{ t: "No: check accuracy for each group", ok: true }, { t: "Yes: 92% is high", why: "A high average can hide a group with many mistakes." }],
          explain: "Fairness is about who the mistakes fall on.",
        },
        {
          id: "c2",
          kind: "choice",
          q: "A hiring tool learned from 10 years of past decisions that favoured one group. What will it probably do?",
          options: [{ t: "Repeat the same unfair pattern", ok: true }, { t: "Become fair by itself", why: "It learns from the past; it doesn't know the past was unfair." }, { t: "Pick people at random", why: "It picks what past decisions picked." }],
          explain: "A model trained on unfair decisions learns to make them.",
        },
        {
          id: "c3",
          kind: "choice",
          q: "What did the Gender Shades study show?",
          options: [{ t: "Face-analysis errors were far higher for darker-skinned women than lighter-skinned men", ok: true }, { t: "All face-analysis systems were equally accurate for everyone", why: "Error rates ranged from at most 0.8% to up to 34.7%." }, { t: "Face analysis can't be tested", why: "The study tested it, group by group." }],
          explain: "Up to 34.7% errors for darker-skinned women, at most 0.8% for lighter-skinned men.",
        },
      ],
    },
  ],
};
