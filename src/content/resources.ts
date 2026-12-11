/**
 * Every link here was checked on 11 Dec 2026. Keep descriptions factual: what it is, who it suits.
 * "free" means the core material can be used at no cost (some platforms charge for certificates).
 */
export type ResType = "course" | "book" | "tool" | "video";
export type Audience = "kids" | "teens" | "adults";
export type Level = "beginner" | "intermediate" | "advanced";

export interface Resource {
  title: string;
  by: string;
  url: string;
  type: ResType;
  audience: Audience[];
  level: Level;
  free: boolean;
  note: string;
}

export const RESOURCES: Resource[] = [
  // ---------- play first (all ages) ----------
  { title: "Teachable Machine", by: "Google", url: "https://teachablemachine.withgoogle.com/", type: "tool", audience: ["kids", "teens", "adults"], level: "beginner", free: true, note: "Train an image, sound or pose model with your webcam in minutes. No code." },
  { title: "Quick, Draw!", by: "Google", url: "https://quickdraw.withgoogle.com/", type: "tool", audience: ["kids", "teens"], level: "beginner", free: true, note: "Doodle, and a neural network guesses what you drew." },
  { title: "Machine Learning for Kids", by: "Dale Lane", url: "https://machinelearningforkids.co.uk/", type: "tool", audience: ["kids", "teens"], level: "beginner", free: true, note: "Train models and use them in Scratch projects. Great for classrooms." },
  { title: "AI lessons and tools", by: "Code.org", url: "https://code.org/ai", type: "course", audience: ["kids", "teens"], level: "beginner", free: true, note: "Short, classroom-ready AI activities and videos." },
  { title: "Day of AI", by: "Day of AI (from MIT RAISE)", url: "https://www.dayofai.org/", type: "course", audience: ["kids", "teens"], level: "beginner", free: true, note: "Free K-12 AI curriculum with lesson plans for teachers and parents." },
  { title: "AI Experiments", by: "Experiments with Google", url: "https://experiments.withgoogle.com/collection/ai", type: "tool", audience: ["kids", "teens", "adults"], level: "beginner", free: true, note: "A gallery of playful AI demos in the browser." },
  { title: "Five Big Ideas in AI", by: "AI4K12", url: "https://ai4k12.org/", type: "course", audience: ["teens", "adults"], level: "beginner", free: true, note: "The guidelines many schools use to plan AI teaching. Useful for teachers and parents." },

  // ---------- understand (teens, adults) ----------
  { title: "Elements of AI", by: "University of Helsinki & MinnaLearn", url: "https://www.elementsofai.com/", type: "course", audience: ["teens", "adults"], level: "beginner", free: true, note: "A gentle, no-code introduction to what AI is and isn't." },
  { title: "AI for Everyone", by: "DeepLearning.AI (Coursera)", url: "https://www.coursera.org/learn/ai-for-everyone", type: "course", audience: ["adults"], level: "beginner", free: true, note: "Non-technical overview by Andrew Ng. Free to audit; certificate is paid." },
  { title: "Neural networks series", by: "3Blue1Brown", url: "https://www.3blue1brown.com/topics/neural-networks", type: "video", audience: ["teens", "adults"], level: "beginner", free: true, note: "Beautiful visual explanations of neurons, gradient descent and transformers." },
  { title: "TensorFlow Playground", by: "Google", url: "https://playground.tensorflow.org/", type: "tool", audience: ["teens", "adults"], level: "beginner", free: true, note: "Stack neurons and watch a real network learn, in the browser." },
  { title: "Transformer Explainer", by: "Georgia Tech Polo Club", url: "https://poloclub.github.io/transformer-explainer/", type: "tool", audience: ["teens", "adults"], level: "intermediate", free: true, note: "Look inside GPT-2 as it predicts the next token." },
  { title: "The Illustrated Transformer", by: "Jay Alammar", url: "https://jalammar.github.io/illustrated-transformer/", type: "course", audience: ["teens", "adults"], level: "intermediate", free: true, note: "The classic picture-by-picture explanation of attention." },

  // ---------- foundations: Python and maths ----------
  { title: "The Python Tutorial", by: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/", type: "course", audience: ["teens", "adults"], level: "beginner", free: true, note: "The official tutorial. Short and reliable." },
  { title: "CS50's Introduction to Programming with Python", by: "Harvard", url: "https://cs50.harvard.edu/python/", type: "course", audience: ["teens", "adults"], level: "beginner", free: true, note: "Lectures, problem sets and an auto-grader." },
  { title: "Kaggle Learn: Python and Intro to ML", by: "Kaggle", url: "https://www.kaggle.com/learn", type: "course", audience: ["teens", "adults"], level: "beginner", free: true, note: "Bite-size notebooks you run in the browser." },
  { title: "Linear algebra", by: "Khan Academy", url: "https://www.khanacademy.org/math/linear-algebra", type: "course", audience: ["teens", "adults"], level: "beginner", free: true, note: "Vectors and matrices: the language of every model." },

  // ---------- machine learning ----------
  { title: "Machine Learning Crash Course", by: "Google", url: "https://developers.google.com/machine-learning/crash-course", type: "course", audience: ["teens", "adults"], level: "beginner", free: true, note: "Interactive modules on regression, classification, neural nets and fairness." },
  { title: "Machine Learning Specialization", by: "DeepLearning.AI & Stanford (Coursera)", url: "https://www.coursera.org/specializations/machine-learning-introduction", type: "course", audience: ["adults"], level: "beginner", free: true, note: "Andrew Ng's well-known course. Free to audit; certificate is paid." },
  { title: "CS50's Introduction to AI with Python", by: "Harvard", url: "https://cs50.harvard.edu/ai/", type: "course", audience: ["teens", "adults"], level: "intermediate", free: true, note: "Search, logic, probability, learning and neural networks, with projects." },
  { title: "scikit-learn User Guide", by: "scikit-learn", url: "https://scikit-learn.org/stable/user_guide.html", type: "course", audience: ["adults"], level: "intermediate", free: true, note: "The reference for classic ML in Python." },

  // ---------- deep learning and LLMs ----------
  { title: "Practical Deep Learning for Coders", by: "fast.ai", url: "https://course.fast.ai/", type: "course", audience: ["adults"], level: "intermediate", free: true, note: "Top-down: build working models from lesson 1." },
  { title: "Neural Networks: Zero to Hero", by: "Andrej Karpathy", url: "https://karpathy.ai/zero-to-hero.html", type: "video", audience: ["adults"], level: "intermediate", free: true, note: "Code backprop, a language model and GPT from scratch." },
  { title: "MIT 6.S191: Introduction to Deep Learning", by: "MIT", url: "https://introtodeeplearning.com/", type: "course", audience: ["adults"], level: "intermediate", free: true, note: "Fast, modern lecture series with labs." },
  { title: "PyTorch Tutorials", by: "PyTorch", url: "https://pytorch.org/tutorials/", type: "course", audience: ["adults"], level: "intermediate", free: true, note: "Official hands-on tutorials." },
  { title: "Hugging Face LLM Course", by: "Hugging Face", url: "https://huggingface.co/learn/llm-course", type: "course", audience: ["adults"], level: "intermediate", free: true, note: "Tokenizers, transformers, fine-tuning and sharing models." },
  { title: "CS231n: Deep Learning for Computer Vision", by: "Stanford", url: "https://cs231n.stanford.edu/", type: "course", audience: ["adults"], level: "advanced", free: true, note: "The classic vision course. Notes are excellent." },
  { title: "CS224n: NLP with Deep Learning", by: "Stanford", url: "https://web.stanford.edu/class/cs224n/", type: "course", audience: ["adults"], level: "advanced", free: true, note: "Word vectors to transformers, with assignments." },

  // ---------- AI engineering ----------
  { title: "Anthropic courses", by: "Anthropic (GitHub)", url: "https://github.com/anthropics/courses", type: "course", audience: ["adults"], level: "intermediate", free: true, note: "Prompt engineering, tool use and evaluations as notebooks." },
  { title: "OpenAI Cookbook", by: "OpenAI", url: "https://cookbook.openai.com/", type: "course", audience: ["adults"], level: "intermediate", free: true, note: "Recipes for embeddings, RAG, function calling and more." },
  { title: "Prompt Engineering Guide", by: "DAIR.AI", url: "https://www.promptingguide.ai/", type: "course", audience: ["teens", "adults"], level: "beginner", free: true, note: "Techniques from simple prompts to agents, with examples." },
  { title: "DeepLearning.AI short courses", by: "DeepLearning.AI", url: "https://www.deeplearning.ai/short-courses/", type: "course", audience: ["adults"], level: "intermediate", free: true, note: "1–2 hour courses on RAG, agents and evals. Videos free; some labs need a paid plan." },
  { title: "Hugging Face AI Agents Course", by: "Hugging Face", url: "https://huggingface.co/learn/agents-course", type: "course", audience: ["adults"], level: "intermediate", free: true, note: "Build and evaluate agents with tools." },
  { title: "LLM Zoomcamp", by: "DataTalks.Club", url: "https://github.com/DataTalksClub/llm-zoomcamp", type: "course", audience: ["adults"], level: "intermediate", free: true, note: "A free cohort-style course on RAG and production LLM apps." },
  { title: "Made With ML", by: "Goku Mohandas", url: "https://madewithml.com/", type: "course", audience: ["adults"], level: "advanced", free: true, note: "MLOps: testing, serving and monitoring ML systems." },
  { title: "smol course (fine-tuning)", by: "Hugging Face", url: "https://github.com/huggingface/smol-course", type: "course", audience: ["adults"], level: "advanced", free: true, note: "Fine-tune and align small language models on a laptop budget." },
  { title: "Kaggle Competitions", by: "Kaggle", url: "https://www.kaggle.com/competitions", type: "tool", audience: ["teens", "adults"], level: "intermediate", free: true, note: "Practise on real datasets and learn from other people's notebooks." },
  { title: "Hugging Face Learn", by: "Hugging Face", url: "https://huggingface.co/learn", type: "course", audience: ["adults"], level: "intermediate", free: true, note: "All Hugging Face courses in one place: LLMs, agents, diffusion, audio and more." },
  { title: "Lil'Log", by: "Lilian Weng", url: "https://lilianweng.github.io/", type: "course", audience: ["adults"], level: "advanced", free: true, note: "Deep, careful write-ups of modern AI research topics." },

  // ---------- books ----------
  { title: "Understanding Deep Learning", by: "Simon J. D. Prince (MIT Press, 2023)", url: "https://udlbook.github.io/udlbook/", type: "book", audience: ["adults"], level: "intermediate", free: true, note: "Clear modern textbook. Free PDF and notebooks from the author." },
  { title: "Dive into Deep Learning", by: "Zhang, Lipton, Li & Smola", url: "https://d2l.ai/", type: "book", audience: ["adults"], level: "intermediate", free: true, note: "Free interactive book with runnable PyTorch code." },
  { title: "Mathematics for Machine Learning", by: "Deisenroth, Faisal & Ong", url: "https://mml-book.github.io/", type: "book", audience: ["adults"], level: "intermediate", free: true, note: "The maths you need, free PDF." },
  { title: "An Introduction to Statistical Learning (Python edition)", by: "James, Witten, Hastie, Tibshirani & Taylor", url: "https://www.statlearning.com/", type: "book", audience: ["adults"], level: "beginner", free: true, note: "The friendliest serious ML textbook. Free PDF." },
  { title: "Deep Learning", by: "Goodfellow, Bengio & Courville", url: "https://www.deeplearningbook.org/", type: "book", audience: ["adults"], level: "advanced", free: true, note: "The classic theory book, free to read online." },
  { title: "You Look Like a Thing and I Love You", by: "Janelle Shane", url: "https://www.janelleshane.com/book-you-look-like-a-thing", type: "book", audience: ["teens", "adults"], level: "beginner", free: false, note: "Funny, illustrated look at how AI gets things wrong. Great for curious teens." },
  { title: "The Hundred-Page Machine Learning Book", by: "Andriy Burkov", url: "https://themlbook.com/", type: "book", audience: ["adults"], level: "beginner", free: false, note: "A compact overview of ML. The author offers a read-first, pay-later model." },
  { title: "Hands-On Machine Learning (notebooks)", by: "Aurélien Géron", url: "https://github.com/ageron/handson-ml3", type: "book", audience: ["adults"], level: "intermediate", free: false, note: "The most practical ML book. Book is paid; all notebooks are free on GitHub." },
  { title: "Deep Learning with Python, 3rd edition", by: "François Chollet (Manning)", url: "https://www.manning.com/books/deep-learning-with-python-third-edition", type: "book", audience: ["adults"], level: "intermediate", free: false, note: "Intuition-first deep learning from the creator of Keras." },
  { title: "Build a Large Language Model (From Scratch)", by: "Sebastian Raschka (Manning)", url: "https://www.manning.com/books/build-a-large-language-model-from-scratch", type: "book", audience: ["adults"], level: "intermediate", free: false, note: "Code a GPT-style model step by step. Code is free on GitHub." },
  { title: "Hands-On Large Language Models", by: "Jay Alammar & Maarten Grootendorst", url: "https://www.llm-book.com/", type: "book", audience: ["adults"], level: "intermediate", free: false, note: "Very visual guide to using and fine-tuning LLMs." },
  { title: "AI Engineering", by: "Chip Huyen (O'Reilly)", url: "https://huyenchip.com/books/", type: "book", audience: ["adults"], level: "intermediate", free: false, note: "Building real applications on foundation models: evals, RAG, agents, cost." },
  { title: "Designing Machine Learning Systems", by: "Chip Huyen (O'Reilly)", url: "https://github.com/chiphuyen/dmls-book", type: "book", audience: ["adults"], level: "advanced", free: false, note: "Data, deployment and monitoring for production ML." },
  { title: "LLM Engineer's Handbook", by: "Paul Iusztin & Maxime Labonne (Packt)", url: "https://github.com/PacktPublishing/LLM-Engineers-Handbook", type: "book", audience: ["adults"], level: "advanced", free: false, note: "End-to-end LLM system with code: data, fine-tuning, RAG, deployment." },
];

export const TYPE_LABEL: Record<ResType, string> = { course: "Course", book: "Book", tool: "Play / tool", video: "Video series" };
export const AUDIENCE_LABEL: Record<Audience, string> = { kids: "Kids 8–12", teens: "Teens 13–17", adults: "Adults & career" };
