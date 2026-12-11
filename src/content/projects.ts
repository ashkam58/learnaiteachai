export interface Project {
  title: string;
  time: string;
  tools: string;
  skills: string[];
  steps: string[];
  done: string;
  link?: { label: string; url: string };
}

export const PROJECTS: { id: "kids" | "teens" | "adults"; title: string; ages: string; intro: string; items: Project[] }[] = [
  {
    id: "kids",
    title: "Explorers",
    ages: "Ages 8–12",
    intro: "No typing walls. Build something that works in one sitting, then ask why it makes mistakes.",
    items: [
      {
        title: "Rock, Paper, Scissors AI",
        time: "45 minutes",
        tools: "Teachable Machine + a webcam",
        skills: ["Training data", "Testing", "Accuracy"],
        steps: ["Record 30 photos of each hand shape", "Train the model", "Test with a friend's hand", "Count right and wrong out of 10"],
        done: "You can say what accuracy it got and one reason it failed.",
        link: { label: "Open Teachable Machine", url: "https://teachablemachine.withgoogle.com/" },
      },
      {
        title: "Doodle detective",
        time: "30 minutes",
        tools: "Quick, Draw!",
        skills: ["How models guess", "Bias in data"],
        steps: ["Play 3 rounds", "Find a drawing it got wrong", "Draw the same thing in a different style", "Write down what the AI seems to expect"],
        done: "You can explain how the training doodles shaped its guesses.",
        link: { label: "Open Quick, Draw!", url: "https://quickdraw.withgoogle.com/" },
      },
      {
        title: "A Scratch chatbot that learns",
        time: "1–2 hours",
        tools: "Machine Learning for Kids + Scratch",
        skills: ["Text classification", "Labels", "Programming with a model"],
        steps: ["Make two labels, like “happy” and “sad”", "Type 10 examples each", "Train", "Make a Scratch sprite answer differently for each label"],
        done: "Your sprite reacts correctly to sentences you never typed before.",
        link: { label: "Open Machine Learning for Kids", url: "https://machinelearningforkids.co.uk/" },
      },
      {
        title: "Kitchen fruit sorter (no screen!)",
        time: "30 minutes",
        tools: "A ruler, some fruit, paper",
        skills: ["Features", "Threshold rules", "Accuracy"],
        steps: ["Measure 10 fruits", "Find a size rule that sorts them", "Test the rule on 5 new fruits", "Work out the accuracy"],
        done: "You found where your rule breaks, just like the robot in Episode 1.",
      },
    ],
  },
  {
    id: "teens",
    title: "Builders",
    ages: "Ages 13–17",
    intro: "Real Python, real data, small enough to finish. Each one adds a single new idea.",
    items: [
      {
        title: "Spam or not? A word-count classifier",
        time: "2–3 hours",
        tools: "Python",
        skills: ["Features from text", "Probability", "Test sets"],
        steps: ["Write 20 spam and 20 normal messages", "Count words per class", "Score new messages by their words", "Measure accuracy on 10 new messages"],
        done: "Your classifier beats guessing, and you know which words fool it.",
      },
      {
        title: "Name generator with a bigram model",
        time: "2 hours",
        tools: "Python",
        skills: ["Counting pairs", "Probabilities", "Sampling"],
        steps: ["Collect 200 names", "Count letter pairs", "Sample letter by letter", "Add temperature"],
        done: "It invents names that sound real, and you can change how wild they are.",
        link: { label: "Karpathy's makemore (Zero to Hero)", url: "https://karpathy.ai/zero-to-hero.html" },
      },
      {
        title: "Handwritten digit recogniser",
        time: "3–4 hours",
        tools: "Python + PyTorch (or Keras)",
        skills: ["Neural networks", "Training loops", "Confusion matrix"],
        steps: ["Load MNIST", "Train a small network", "Plot loss going down", "Find the digits it confuses"],
        done: "Over 95% test accuracy and a screenshot of its worst mistakes.",
        link: { label: "PyTorch tutorials", url: "https://pytorch.org/tutorials/" },
      },
      {
        title: "Your first Kaggle submission",
        time: "1 weekend",
        tools: "Kaggle notebooks",
        skills: ["Data cleaning", "Baselines", "Honest validation"],
        steps: ["Do Kaggle Learn's Intro to ML", "Make a simple baseline", "Improve one thing at a time", "Submit and write what helped"],
        done: "You're on the leaderboard and can explain each change.",
        link: { label: "Kaggle Learn", url: "https://www.kaggle.com/learn" },
      },
    ],
  },
  {
    id: "adults",
    title: "Engineers",
    ages: "18+, college and career switchers",
    intro: "Portfolio projects that mirror real AI engineer work. Ship them, measure them, write them up.",
    items: [
      {
        title: "Gradient descent and a neural net from scratch",
        time: "1 weekend",
        tools: "NumPy",
        skills: ["Backpropagation", "Vectorisation", "Debugging numerics"],
        steps: ["Fit a line with gradient descent", "Add a hidden layer", "Check gradients numerically", "Train on a toy dataset"],
        done: "Your hand-written net matches PyTorch's results on the same data.",
        link: { label: "Neural Networks: Zero to Hero", url: "https://karpathy.ai/zero-to-hero.html" },
      },
      {
        title: "Image classifier, deployed",
        time: "1 week",
        tools: "fast.ai or PyTorch, Hugging Face Spaces",
        skills: ["Transfer learning", "Data collection", "Deployment"],
        steps: ["Collect your own labelled photos", "Fine-tune a pretrained model", "Study the errors", "Deploy a demo"],
        done: "A public link anyone can try, with known failure cases listed.",
        link: { label: "Practical Deep Learning (fast.ai)", url: "https://course.fast.ai/" },
      },
      {
        title: "RAG assistant with evaluations",
        time: "2 weeks",
        tools: "An LLM API, an embedding model, a vector index",
        skills: ["Chunking and retrieval", "Prompting", "Evals", "Citations"],
        steps: ["Index your notes or docs", "Retrieve top passages", "Answer with citations", "Write 30 test questions and score every change"],
        done: "A score that goes up when you improve it, and an honest list of failures.",
        link: { label: "Anthropic courses", url: "https://github.com/anthropics/courses" },
      },
      {
        title: "A tool-using agent with guardrails",
        time: "2 weeks",
        tools: "An LLM API with tool calling",
        skills: ["Tool design", "Agent loops", "Safety limits", "Logging"],
        steps: ["Give it 3 tools (search, calculator, calendar)", "Limit steps and spending", "Log every action", "Red-team it with tricky requests"],
        done: "It completes 8 of 10 test tasks and refuses the unsafe ones.",
        link: { label: "Hugging Face Agents Course", url: "https://huggingface.co/learn/agents-course" },
      },
      {
        title: "Build GPT from scratch",
        time: "2–3 weekends",
        tools: "PyTorch",
        skills: ["Tokenisation", "Attention", "Training at small scale"],
        steps: ["Follow “Let's build GPT”", "Train on a text you choose", "Change one design choice", "Write up what changed"],
        done: "A blog post explaining your model with samples and a loss curve.",
        link: { label: "nanoGPT on GitHub", url: "https://github.com/karpathy/nanoGPT" },
      },
    ],
  },
];
