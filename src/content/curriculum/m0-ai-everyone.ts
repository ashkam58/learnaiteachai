import type { Module } from "./types";

/**
 * Module 0: AI literacy for everyone, no coding. Covers the AI4K12 "big ideas" the coding modules
 * don't: what AI is and isn't, why chatbots make things up, and how bias comes from data.
 * Each lesson is a step lesson (src/content/steps/ai-everyone.ts).
 */
export const m0: Module = {
  slug: "ai-for-everyone",
  n: 0,
  title: "AI for Everyone",
  short: "How AI learns, why it makes confident mistakes, and how to use it well. No coding.",
  description:
    "Start here, at any age from 10 up: what AI is and isn't, why chatbots sometimes make things up, and where bias comes from. Every lesson is interactive: you train a tiny model, watch a chatbot pick words, and catch a biased sorter. No coding needed.",
  seoTitle: "What is AI? A free interactive AI course for kids, teens and parents (no coding)",
  ages: "10+ and adults",
  weeks: 1,
  accent: "mint",
  books: ["elements-of-ai", "shane-weirdness"],
  coding: false,
  outcomes: [
    "Tell apart programs that follow written rules and models that learned from data",
    "Explain why a chatbot can sound sure and still be wrong, and check the facts that matter",
    "Spot where a model's data leaves people out, and check mistakes for each group",
  ],
  project: {
    title: "AI detective report",
    brief: "Pick one AI app you use. Write down what data it probably learned from, one mistake you caught it making, who it might work less well for, and one rule you will follow when you use it.",
  },
  lessons: [
    {
      slug: "what-is-ai",
      title: "What AI is (and isn't)",
      minutes: 15,
      summary: "The difference between a computer following rules a person wrote and a computer learning a rule from examples, and what today's AI can and can't do.",
      why: "AI is in your phone, your feeds and your homework help. Knowing that it learns patterns from examples, instead of knowing things, tells you when to trust it.",
      ideas: [
        { h: "Rules versus learning", p: "Ordinary programs follow rules people wrote. Machine learning finds its own rule from labelled examples, like learning to sort fruit by size after seeing fruit someone already sorted." },
        { h: "Examples are everything", p: "A model only knows the patterns in the data it learned from. New situations unlike that data, such as a cat in snow when it only saw cats indoors, are where it fails." },
        { h: "Prediction, not knowledge", p: "Most AI tools make predictions: the likely label, the next word, the video you might watch next. A prediction can be confident and still wrong." },
        { h: "Narrow skills", p: "Today's AI can be excellent at the particular tasks it was trained for, with no common sense outside them. It has no feelings or goals of its own." },
      ],
      mistakes: [
        "Thinking AI is always right because computers don't make mistakes: a model can learn the wrong pattern.",
        "Calling every program AI: a microwave timer follows a fixed rule someone wrote.",
        "Assuming more data always helps: the data has to cover the situations the model will meet.",
      ],
      tryIt: "List five apps you used this week. For each one, guess: does it follow fixed rules, or did it learn from data? If it learned, what data would it have learned from?",
      lab: "teach-a-machine",
      refs: [
        { book: "elements-of-ai", where: "Chapter 1: What is AI?", url: "https://course.elementsofai.com/" },
        { book: "shane-weirdness", where: "How AI learns from examples, and the odd shortcuts it takes" },
      ],
      quiz: [
        { q: "Which of these learned its rule from examples?", options: ["A spam filter trained on emails people marked as spam", "A microwave that stops after 30 seconds", "A calculator adding 7 + 5"], why: "Only the spam filter learned its rule from labelled examples; the others follow rules people wrote." },
        { q: "A model learned to spot cats from indoor photos only. What is most likely with a photo of a cat in the snow?", options: ["It may get it wrong, because snow photos look unlike its training data", "It will be right, because a cat is a cat", "It will refuse to answer"], why: "Models work best on data like the data they learned from." },
        { q: "What does a machine-learning model need in order to learn a rule?", options: ["Labelled examples", "A faster processor", "A programmer to type the rule in"], why: "Learning means finding the rule from examples; if a programmer typed it in, it would be an ordinary program." },
        { q: "Which best describes today's AI tools?", options: ["Very good at specific tasks they were trained for", "Able to do any task a person can", "Conscious, with goals of their own"], why: "Today's AI is narrow: strong on trained tasks, with no common sense or goals outside them." },
        { q: "Put the steps of making a machine-learning model in order.", order: ["Collect examples", "Label them", "Train the model", "Test it on new examples", "Use it and keep checking"], why: "Data first, then labels, training, testing on examples it hasn't seen, and checking it keeps working once people use it." },
      ],
    },
    {
      slug: "why-chatbots-make-things-up",
      title: "Why chatbots make things up",
      minutes: 15,
      summary: "Chatbots write by predicting the next word from patterns in text. That makes them fluent, and it is also why they sometimes state false things with confidence.",
      why: "Chatbots help with writing, ideas and explanations, but they can invent facts, quotes and sources. Knowing why lets you use them well and check what matters.",
      ideas: [
        { h: "One word at a time", p: "A chatbot picks a likely next word (more exactly, a token), adds it, and repeats. Each choice comes from patterns in the huge amount of text it learned from." },
        { h: "Likely is not the same as true", p: "The model scores how likely words are to come next, not whether the sentence is true. A fluent, confident sentence can be made up. This is called a hallucination." },
        { h: "Where it goes wrong most", p: "Rare facts, exact numbers, dates, quotes, sources and recent events are where made-up answers appear most, because the patterns are weak or missing." },
        { h: "Check what matters", p: "Use chatbots for drafts and ideas, and check facts, numbers and quotes in a trusted source. Giving the chatbot a document to answer from reduces guessing." },
      ],
      mistakes: [
        "Trusting a quote, date or reference because it sounds precise.",
        "Asking the same chatbot whether its answer is true, and stopping there.",
        "Thinking a made-up answer is a rare glitch: it comes from how these models write.",
      ],
      tryIt: "With a parent or teacher if you're under 13, ask a chatbot about a small place you know well, such as your school or street. Mark each sentence true, false or can't check. How many were made up?",
      lab: "next-word-machine",
      refs: [
        { book: "alammar-hollm", where: "Chapter 1: An introduction to large language models" },
        { book: "shane-weirdness", where: "AI that answers confidently and gets things weirdly wrong" },
      ],
      quiz: [
        { q: "What does a chatbot's probability for the next word measure?", options: ["How likely that word is to come next in text like it learned from", "How likely the sentence is to be true", "How many websites agree with it"], why: "The model scores likely continuations of text; truth is not part of the score." },
        { q: "A chatbot gives you a quote with a book title and page number. What should you do before using it?", options: ["Find it in the book or another trusted source", "Use it: a page number means it's real", "Ask the same chatbot if it's sure"], why: "Chatbots can invent quotes, titles and page numbers that look exactly like real ones." },
        { q: "Which request is a chatbot most likely to get wrong?", options: ["The exact population of a small town last year", "Ideas for a birthday party", "A short poem about rain"], why: "Exact, rare or recent facts have weak patterns in the training text; ideas and poems have no single right answer to get wrong." },
        { q: "Why does giving a chatbot a document to answer from reduce made-up answers?", options: ["It can take the facts from the text instead of guessing from patterns", "It makes the model bigger", "It switches off the model's creativity"], why: "With the source text in front of it, the likely next words are the ones in the document (this is what RAG does)." },
        { q: "What is a hallucination in AI?", options: ["A confident answer that isn't true", "A picture the AI imagines at night", "When the AI refuses to answer"], why: "Hallucination is the name for fluent, confident output that is false or made up." },
      ],
    },
    {
      slug: "bias-comes-from-data",
      title: "Bias comes from data",
      minutes: 15,
      summary: "A model learns whatever patterns are in its training data, including the gaps. See it happen with a mango sorter, then in a real study of face-analysis systems.",
      why: "AI helps decide what people see and sometimes who gets noticed. If the data leaves people out, the model works worse for them, and nobody notices unless they check.",
      ideas: [
        { h: "Models copy their data", p: "A sorter trained only on daylight photos learns what ripe mangoes look like in daylight. On evening photos it makes far more mistakes. Nothing is broken: the data was narrow." },
        { h: "Overall accuracy can hide unfairness", p: "A model that is right 95% of the time overall can be right only half the time for a smaller group. Always check mistakes for each group separately." },
        { h: "A real example", p: "The 2018 Gender Shades study tested commercial face-analysis systems: error rates were up to 34.7% for darker-skinned women and at most 0.8% for lighter-skinned men." },
        { h: "Fixing it", p: "Collect data that represents everyone the model will serve, test each group separately, involve the people affected, and sometimes decide not to use a model at all." },
      ],
      mistakes: [
        "Assuming a computer can't be unfair because it has no opinions: it repeats the patterns in its data.",
        "Checking only overall accuracy.",
        "Adding more data of the same kind: the group that was missing needs to be in the data.",
      ],
      tryIt: "Pick an AI you use, such as a photo filter, voice typing or a video feed. Who might it work less well for, and what examples would you collect to test that?",
      lab: "teach-a-machine",
      refs: [{ book: "shane-weirdness", where: "AI learning the wrong lesson from its data" }],
      quiz: [
        { q: "A mango sorter learned only from daylight photos. Which mangoes will it get wrong most?", options: ["Ripe mangoes photographed in the evening", "Unripe mangoes photographed in daylight", "None: computers are fair"], why: "Evening photos are darker, so ripe mangoes look like the unripe ones it saw in daylight." },
        { q: "A model is right 95% of the time overall. What should you check next?", options: ["How often it is right for each group separately", "Nothing: 95% is great", "How fast it runs"], why: "An overall score can hide a group the model often gets wrong." },
        { q: "A test has 90 photos from group A (all right) and 10 from group B (5 right). What is the overall accuracy, in percent?", answer: 95, unit: "%", why: "95 right out of 100 is 95%, even though group B gets only 50%." },
        { q: "In the 2018 Gender Shades study, which group had the highest error rates?", options: ["Darker-skinned women", "Lighter-skinned men", "All groups were the same"], why: "Errors reached 34.7% for darker-skinned women and were at most 0.8% for lighter-skinned men." },
        { q: "What is the best first fix when a model works badly for one group?", options: ["Collect more representative data and test each group", "Hide that group's results", "Make the model run faster"], why: "The model can only learn what is in its data, and you only know it's fixed if you test each group." },
      ],
    },
  ],
};
