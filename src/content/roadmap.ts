import type { LabSlug } from "@/labs/registry";

export interface Stage {
  n: number;
  title: string;
  time: string;
  who: string;
  why: string;
  skills: string[];
  labs: LabSlug[];
  /** LearnFun curriculum modules (slugs) that teach this stage. */
  modules: string[];
  /** URLs from RESOURCES (kept in sync by the resources test). */
  resources: string[];
  project: { title: string; done: string };
}

export const ROADMAP: Stage[] = [
  {
    n: 0,
    title: "Curiosity and intuition",
    time: "2–4 weeks, any age",
    who: "Everyone starts here, from age 8 to 48.",
    why: "You learn faster when you already have a picture in your head. Play with models before you build them.",
    skills: ["What AI can and can't do", "Data, labels, training and testing", "Neurons and learning as pictures"],
    labs: ["teach-a-machine", "build-a-neuron"],
    modules: [],
    resources: ["https://teachablemachine.withgoogle.com/", "https://www.elementsofai.com/", "https://www.3blue1brown.com/topics/neural-networks"],
    project: { title: "Rock-paper-scissors AI with Teachable Machine", done: "It recognises your hand, you measured its accuracy on a friend's hand, and you can explain why it fails." },
  },
  {
    n: 1,
    title: "Python and computational thinking",
    time: "6–10 weeks",
    who: "Ages 11+. Younger learners can start with Scratch and Machine Learning for Kids.",
    why: "Python is the language of AI. You need loops, functions, lists and dictionaries to feel at home.",
    skills: ["Variables, loops, functions", "Lists, dictionaries, files", "Breaking problems into steps", "Reading error messages calmly"],
    labs: [],
    modules: ["python-foundations", "algorithms-and-data-structures"],
    resources: ["https://docs.python.org/3/tutorial/", "https://cs50.harvard.edu/python/", "https://www.kaggle.com/learn"],
    project: { title: "A quiz game, then a CSV marks analyser", done: "Your program reads a file, handles bad input and prints a summary you checked by hand." },
  },
  {
    n: 2,
    title: "The maths that matters",
    time: "6–8 weeks, alongside stage 1",
    who: "Ages 13+. School algebra is enough to begin.",
    why: "Models are vectors, matrices, slopes and probabilities. You need intuition more than proofs.",
    skills: ["Vectors, dot products, distance", "Matrices as transformations", "Slopes and derivatives (gradients)", "Probability and averages"],
    labs: ["loss-valley", "word-map"],
    modules: ["data-analysis-python"],
    resources: ["https://www.khanacademy.org/math/linear-algebra", "https://www.3blue1brown.com/topics/neural-networks", "https://mml-book.github.io/"],
    project: { title: "Gradient descent from scratch", done: "Your NumPy code fits a straight line to data and you can plot the loss going down." },
  },
  {
    n: 3,
    title: "Classic machine learning",
    time: "8 weeks",
    who: "Ages 15+ and adults.",
    why: "Most real-world ML is still tables of data. Learn to frame problems, split data and measure honestly.",
    skills: ["Regression and classification", "Train/validation/test splits", "Overfitting and regularisation", "Metrics: accuracy, precision, recall", "scikit-learn pipelines"],
    labs: ["teach-a-machine"],
    modules: ["data-preparation", "feature-engineering", "machine-learning-scikit-learn"],
    resources: ["https://developers.google.com/machine-learning/crash-course", "https://www.coursera.org/specializations/machine-learning-introduction", "https://www.statlearning.com/", "https://scikit-learn.org/stable/user_guide.html"],
    project: { title: "A Kaggle competition entry (start with Titanic)", done: "You beat a simple baseline on a held-out set and wrote down what did and didn't help." },
  },
  {
    n: 4,
    title: "Deep learning",
    time: "8–10 weeks",
    who: "Ages 16+ and adults.",
    why: "Neural networks power vision, speech and language. Train them, debug them, and know why they work.",
    skills: ["PyTorch tensors and autograd", "Backpropagation", "Convolutional networks", "Training loops, learning rates, augmentation"],
    labs: ["build-a-neuron", "loss-valley", "how-computers-see"],
    modules: ["machine-learning-scikit-learn"],
    resources: ["https://course.fast.ai/", "https://karpathy.ai/zero-to-hero.html", "https://introtodeeplearning.com/", "https://udlbook.github.io/udlbook/", "https://pytorch.org/tutorials/"],
    project: { title: "An image classifier for your own photos, deployed", done: "Anyone can try it from a link (e.g. a Hugging Face Space), and you know which classes it confuses." },
  },
  {
    n: 5,
    title: "Language models and transformers",
    time: "6–8 weeks",
    who: "Ages 16+ and adults.",
    why: "Know what happens between your prompt and the answer: tokens, embeddings, attention, sampling.",
    skills: ["Tokenisation", "Embeddings and similarity", "Attention and transformer blocks", "Pre-training vs fine-tuning", "Decoding and temperature"],
    labs: ["token-chopper", "next-word-machine", "word-map"],
    modules: ["llms-and-ai-engineering"],
    resources: ["https://karpathy.ai/zero-to-hero.html", "https://jalammar.github.io/illustrated-transformer/", "https://poloclub.github.io/transformer-explainer/", "https://huggingface.co/learn/llm-course", "https://web.stanford.edu/class/cs224n/"],
    project: { title: "Train a tiny GPT on text you love", done: "It generates text in that style, and you can explain every part of the training script." },
  },
  {
    n: 6,
    title: "Build with LLMs (AI engineering)",
    time: "8 weeks",
    who: "Adults and advanced teens. This is what most AI engineer jobs are about today.",
    why: "Turning a model into a reliable product: prompts, retrieval, tools, agents, evaluation and cost.",
    skills: ["Prompting as programming", "RAG: retrieval with embeddings", "Tool use and agents", "Evals and test sets", "Cost, latency and safety"],
    labs: ["token-chopper", "word-map"],
    modules: ["llms-and-ai-engineering"],
    resources: ["https://github.com/anthropics/courses", "https://cookbook.openai.com/", "https://www.promptingguide.ai/", "https://huggingface.co/learn/agents-course", "https://github.com/DataTalksClub/llm-zoomcamp"],
    project: { title: "A study assistant over your own notes, with citations and an eval set", done: "It answers with sources, says “I don't know” when it should, and you track its score on 30 test questions." },
  },
  {
    n: 7,
    title: "Production and MLOps",
    time: "6 weeks",
    who: "Adults heading for a job.",
    why: "Companies hire people who can ship, monitor and improve models, not only train them.",
    skills: ["APIs (FastAPI), Docker", "Testing ML code", "Monitoring, drift and feedback loops", "Data and model versioning"],
    labs: [],
    modules: [],
    resources: ["https://madewithml.com/", "https://github.com/chiphuyen/dmls-book", "https://github.com/PacktPublishing/LLM-Engineers-Handbook"],
    project: { title: "Ship a model behind an API", done: "It runs in a container, has tests, logs every request, and a dashboard shows cost and errors." },
  },
  {
    n: 8,
    title: "Portfolio, community and your first role",
    time: "Ongoing",
    who: "Everyone who wants to work in AI.",
    why: "A small set of finished, explained projects beats a long list of certificates.",
    skills: ["Writing about your work", "Reading papers and docs", "Open-source contributions", "Interview practice: explain trade-offs"],
    labs: [],
    modules: [],
    resources: ["https://www.kaggle.com/competitions", "https://huggingface.co/learn", "https://lilianweng.github.io/"],
    project: { title: "A 4-project portfolio with write-ups", done: "Each project has a demo link, a README with results and limits, and a short blog post." },
  },
];

/** A realistic part-time plan (about 8–10 hours a week). */
export const STUDY_PLAN: { when: string; focus: string; modules: string[]; outcome: string }[] = [
  { when: "Weeks 1–2", focus: "Intuition first: the seven AI labs", modules: [], outcome: "You can explain data, neurons, loss, pixels, tokens and embeddings in your own words." },
  { when: "Month 1", focus: "Python foundations", modules: ["python-foundations"], outcome: "Quiz-master CLI project." },
  { when: "Month 2", focus: "Algorithms and data structures", modules: ["algorithms-and-data-structures"], outcome: "Route planner with BFS and Dijkstra." },
  { when: "Month 3", focus: "NumPy, pandas and Matplotlib", modules: ["data-analysis-python"], outcome: "City weather report." },
  { when: "Month 4", focus: "Data preparation", modules: ["data-preparation"], outcome: "A leak-free cleaning pipeline." },
  { when: "Month 5", focus: "Feature engineering", modules: ["feature-engineering"], outcome: "Review sentiment model." },
  { when: "Months 6–7", focus: "Machine learning with scikit-learn", modules: ["machine-learning-scikit-learn"], outcome: "End-to-end prediction service." },
  { when: "Months 8–9", focus: "Deep learning (roadmap stage 4)", modules: [], outcome: "A deployed image classifier." },
  { when: "Months 10–11", focus: "Language models and AI engineering (stages 5–6)", modules: [], outcome: "A RAG assistant with an evaluation set." },
  { when: "Month 12", focus: "Production and portfolio (stages 7–8)", modules: [], outcome: "Four finished, documented portfolio projects." },
];
