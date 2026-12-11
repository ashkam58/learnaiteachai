/**
 * Season 1 lab catalogue. Server-safe (no React): pages, the sitemap and JSON-LD read it.
 * The interactive part of each lab lives in its own client component (see LabStage.tsx).
 */
export type LabSlug =
  | "teach-a-machine"
  | "build-a-neuron"
  | "loss-valley"
  | "how-computers-see"
  | "token-chopper"
  | "next-word-machine"
  | "word-map";

export type Accent = "blue" | "pink" | "yellow" | "mint";

export interface LabInfo {
  slug: LabSlug;
  episode: number;
  title: string;
  sfx: string; // comic word shown on the title card
  bigIdea: string;
  summary: string;
  accent: Accent;
  ages: string;
  minutes: number;
  objectives: string[];
  glossary: { term: string; def: string }[];
  formula: string;
  code: string;
  furtherReading: { title: string; url: string; note: string }[];
  seoTitle: string;
  seoDescription: string;
  recap: { q: string; a: string }[];
}

export const LABS: LabInfo[] = [
  {
    slug: "teach-a-machine",
    episode: 1,
    title: "Teach a Machine",
    sfx: "SORT!",
    bigIdea: "Machines learn rules from examples.",
    summary:
      "Sort fruit into baskets, then help a robot that can only measure size find the rule. You will train it, test it on fruit it has never seen, and find out why it still makes mistakes.",
    accent: "yellow",
    ages: "8+",
    minutes: 10,
    objectives: [
      "Explain the difference between training data and test data",
      "Find a threshold rule that separates two groups",
      "Measure a model with accuracy and count its mistakes",
      "Explain why one feature is sometimes not enough",
    ],
    glossary: [
      { term: "Data", def: "Examples the machine learns from." },
      { term: "Label", def: "The right answer attached to an example, like \"lemon\"." },
      { term: "Feature", def: "Something we can measure about an example, like size." },
      { term: "Model", def: "The rule the machine learned, like \"smaller than 7 cm means lemon\"." },
      { term: "Accuracy", def: "Right answers divided by all answers." },
      { term: "Test data", def: "New examples kept aside to check the rule honestly." },
    ],
    formula: "prediction = lemon if size < t else orange      accuracy = correct ÷ total",
    code: `# Learn the best size threshold from labelled examples
fruits = [(5.0, "lemon"), (5.5, "lemon"), (6.2, "lemon"), (6.8, "lemon"),
          (7.4, "orange"), (8.1, "orange"), (8.6, "orange"), (9.3, "orange")]

def accuracy(t):
    right = sum((size < t) == (label == "lemon") for size, label in fruits)
    return right / len(fruits)

candidates = [size + 0.05 for size, _ in fruits]  # try a fence just after each fruit
best = max(candidates, key=accuracy)
print(best, accuracy(best))  # about 6.85 and 1.0`,
    furtherReading: [
      { title: "Teachable Machine (Google)", url: "https://teachablemachine.withgoogle.com/", note: "Train a real image model with your webcam. Ages 8+." },
      { title: "Elements of AI", url: "https://www.elementsofai.com/", note: "Free, gentle course for teens and adults." },
      { title: "Machine Learning Crash Course (Google)", url: "https://developers.google.com/machine-learning/crash-course", note: "Free, with interactive exercises. Ages 15+." },
    ],
    seoTitle: "Teach a Machine: what is machine learning? (interactive lesson for kids)",
    seoDescription:
      "A free interactive lesson that explains machine learning with fruit: label data, find a rule, test it and measure accuracy. Ages 8 and up, no coding needed.",
    recap: [
      { q: "What does a machine learn from?", a: "Examples with labels: training data." },
      { q: "Why do we keep test data aside?", a: "To check the rule on examples it has never seen." },
      { q: "Accuracy is…", a: "Correct answers ÷ all answers." },
    ],
  },
  {
    slug: "build-a-neuron",
    episode: 2,
    title: "Build a Neuron",
    sfx: "ZAP!",
    bigIdea: "A neuron multiplies, adds, then decides.",
    summary:
      "Turn weight and bias knobs and watch a decision line swing across the plane. Split the dots by hand, then watch the neuron learn the same thing by itself in slow motion.",
    accent: "blue",
    ages: "10+",
    minutes: 12,
    objectives: [
      "Compute a weighted sum with a bias",
      "Predict whether a neuron fires",
      "See how weights rotate and bias shifts the decision line",
      "Apply the perceptron learning rule by hand",
    ],
    glossary: [
      { term: "Input", def: "A number fed into the neuron, like a point's x and y." },
      { term: "Weight", def: "How much an input matters. Bigger weight, bigger say." },
      { term: "Bias", def: "A push that makes the neuron fire more or less easily." },
      { term: "Weighted sum (z)", def: "Each input times its weight, all added, plus the bias." },
      { term: "Activation", def: "The decision: fire (1) if z > 0, otherwise 0." },
      { term: "Decision boundary", def: "The line where z = 0, splitting yes from no." },
    ],
    formula: "z = w₁·x₁ + w₂·x₂ + b      output = 1 if z > 0 else 0      w ← w + η·(y − ŷ)·x",
    code: `import numpy as np

X = np.array([[2, 3], [3, 1], [-1, -2], [-3, 1]])  # points
y = np.array([1, 1, 0, 0])                          # 1 = yes, 0 = no
w, b, lr = np.zeros(2), 0.0, 1.0

for epoch in range(10):
    for xi, yi in zip(X, y):
        pred = 1 if xi @ w + b > 0 else 0
        w += lr * (yi - pred) * xi   # perceptron rule
        b += lr * (yi - pred)
print(w, b)`,
    furtherReading: [
      { title: "Neural networks, visually (3Blue1Brown)", url: "https://www.3blue1brown.com/topics/neural-networks", note: "The best visual intuition anywhere. Teens and adults." },
      { title: "TensorFlow Playground", url: "https://playground.tensorflow.org/", note: "Stack many neurons and watch them learn in your browser." },
      { title: "Machine Learning Crash Course: neural networks", url: "https://developers.google.com/machine-learning/crash-course", note: "Free, interactive. Ages 15+." },
    ],
    seoTitle: "Build a Neuron: how a neural network neuron works (interactive)",
    seoDescription:
      "Drag weight and bias sliders to see how an artificial neuron draws a decision line, then watch the perceptron learn. Free interactive AI lesson for ages 10 and up.",
    recap: [
      { q: "What does a weight do?", a: "Says how much an input matters (and rotates the line)." },
      { q: "What does the bias do?", a: "Slides the line without turning it." },
      { q: "When does the neuron fire?", a: "When z = w₁x₁ + w₂x₂ + b is greater than 0." },
    ],
  },
  {
    slug: "loss-valley",
    episode: 3,
    title: "Roll Down the Loss Valley",
    sfx: "WHOOSH!",
    bigIdea: "Learning means rolling downhill on mistakes.",
    summary:
      "Loss is a score for how wrong a model is. Roll a ball to the bottom of the valley, let the slope steer it, tune the learning rate, and escape a sneaky false bottom.",
    accent: "mint",
    ages: "11+",
    minutes: 12,
    objectives: [
      "Explain loss as a measure of wrongness",
      "Use the sign of the slope to choose the downhill direction",
      "Apply the update rule w ← w − η·slope",
      "Recognise learning rates that are too small, good, and too big",
      "Explain local minima",
    ],
    glossary: [
      { term: "Loss", def: "A number for how wrong the model is. Lower is better." },
      { term: "Slope (gradient)", def: "How steep the loss is and which way is uphill." },
      { term: "Learning rate (η)", def: "How big each step is." },
      { term: "Gradient descent", def: "Repeat: measure the slope, step the other way." },
      { term: "Local minimum", def: "A dip that is lower than its neighbours but not the lowest overall." },
    ],
    formula: "L(w) = (w − 3)²      slope = 2(w − 3)      w_new = w − η·slope",
    code: `def loss(w):  return (w - 3) ** 2
def slope(w): return 2 * (w - 3)

w, lr = 8.0, 0.1
for step in range(25):
    w = w - lr * slope(w)
print(round(w, 3))  # close to 3, the bottom of the valley`,
    furtherReading: [
      { title: "Gradient descent, visually (3Blue1Brown)", url: "https://www.3blue1brown.com/topics/neural-networks", note: "Chapter 2 of the neural networks series." },
      { title: "Neural Networks: Zero to Hero (Andrej Karpathy)", url: "https://karpathy.ai/zero-to-hero.html", note: "Build backpropagation from scratch in Python. Adults." },
      { title: "Machine Learning Crash Course: linear regression and loss", url: "https://developers.google.com/machine-learning/crash-course", note: "Free and interactive." },
    ],
    seoTitle: "Gradient descent explained interactively: roll down the loss valley",
    seoDescription:
      "See gradient descent work: drag a ball on a loss curve, follow the slope, tune the learning rate and escape local minima. Free interactive lesson for ages 11+.",
    recap: [
      { q: "Positive slope means move…", a: "Left (decrease w): downhill is the other way." },
      { q: "Learning rate too big?", a: "The ball overshoots, bounces, or flies off." },
      { q: "The update rule is…", a: "w_new = w − η × slope." },
    ],
  },
  {
    slug: "how-computers-see",
    episode: 4,
    title: "How Computers See",
    sfx: "BLINK!",
    bigIdea: "To a computer, a picture is a grid of numbers.",
    summary:
      "Paint pixels, then slide a tiny 3×3 filter across them and watch edges light up. This is the trick inside every image-recognition network.",
    accent: "pink",
    ages: "9+",
    minutes: 12,
    objectives: [
      "Describe an image as a grid of numbers",
      "Count the numbers in grayscale and colour images",
      "Compute one convolution output by hand",
      "Choose filters that find vertical or horizontal edges",
      "Work out the output size of a convolution",
    ],
    glossary: [
      { term: "Pixel", def: "One tiny square of a picture, stored as a number." },
      { term: "Grayscale", def: "One number per pixel: 0 is black, 1 (or 255) is white." },
      { term: "RGB", def: "Three numbers per pixel: red, green and blue." },
      { term: "Filter (kernel)", def: "A small grid of weights slid over the image." },
      { term: "Convolution", def: "Multiply the filter by the patch under it, add it all up, move, repeat." },
      { term: "Feature map", def: "The new grid of numbers a filter produces." },
    ],
    formula: "output[r][c] = Σ (patch × kernel)      output size = N − K + 1 (no padding, stride 1)",
    code: `import numpy as np

image = np.zeros((6, 6)); image[:, 3:] = 1      # dark left, bright right
kernel = np.array([[-1, 0, 1]] * 3)             # vertical-edge detector

out = np.zeros((4, 4))
for r in range(4):
    for c in range(4):
        out[r, c] = (image[r:r+3, c:c+3] * kernel).sum()
print(out)  # 3s where dark meets bright, 0s elsewhere`,
    furtherReading: [
      { title: "Quick, Draw! (Google)", url: "https://quickdraw.withgoogle.com/", note: "Doodle and watch a network guess. All ages." },
      { title: "CS231n: Deep Learning for Computer Vision (Stanford)", url: "https://cs231n.stanford.edu/", note: "Free notes and lectures. Adults." },
      { title: "Practical Deep Learning (fast.ai)", url: "https://course.fast.ai/", note: "Train an image classifier in lesson 1. Adults." },
    ],
    seoTitle: "How computers see: pixels and convolution filters (interactive)",
    seoDescription:
      "Paint pixels and slide a convolution filter across them to find edges, the idea behind image AI. Free interactive lesson for ages 9 and up.",
    recap: [
      { q: "A 4×5 colour image holds how many numbers?", a: "4 × 5 × 3 = 60 (red, green, blue for each pixel)." },
      { q: "What does a convolution do at each spot?", a: "Multiplies patch by filter, then adds everything." },
      { q: "A 3×3 filter on a 10×10 image (no padding) gives…", a: "An 8×8 output." },
    ],
  },
  {
    slug: "token-chopper",
    episode: 5,
    title: "Token Chopper",
    sfx: "CHOP!",
    bigIdea: "Language models read tokens, not words.",
    summary:
      "Chop words into the pieces a model knows, watch any sentence turn into token chips and ID numbers, and work out how many words fit in a model's memory.",
    accent: "yellow",
    ages: "9+",
    minutes: 10,
    objectives: [
      "Split words into known pieces with longest-match-first",
      "Count tokens under clear rules",
      "Encode and decode with a vocabulary of IDs",
      "Estimate context-window and API cost from token counts",
    ],
    glossary: [
      { term: "Token", def: "A piece of text the model treats as one unit: a word, part of a word, or a symbol." },
      { term: "Vocabulary", def: "The fixed list of tokens a model knows, each with an ID number." },
      { term: "Token ID", def: "The number that stands for a token. Models only see these numbers." },
      { term: "Subword", def: "A word piece like \"un\" or \"ing\" that lets models handle new words." },
      { term: "Context window", def: "The most tokens a model can read at once." },
    ],
    formula: "words ≈ tokens × 0.75 (English, rough)      cost = tokens ÷ 1000 × price per 1K",
    code: `vocab = {"un", "believ", "able", "play", "ing", "re", "the", "robot", "s"}

def chop(word):
    pieces, i = [], 0
    while i < len(word):
        for j in range(len(word), i, -1):        # longest match first
            if word[i:j] in vocab or j == i + 1: # single letters always allowed
                pieces.append(word[i:j]); i = j; break
    return pieces

print(chop("unbelievable"))  # ['un', 'believ', 'able']
print(chop("replaying"))     # ['re', 'play', 'ing']`,
    furtherReading: [
      { title: "Hugging Face LLM Course: tokenizers", url: "https://huggingface.co/learn/llm-course", note: "Free, hands-on. Teens and adults." },
      { title: "Let's build the GPT tokenizer (Karpathy)", url: "https://karpathy.ai/zero-to-hero.html", note: "Part of Zero to Hero. Adults." },
      { title: "Transformer Explainer", url: "https://poloclub.github.io/transformer-explainer/", note: "See tokens flow through a real GPT-2 in your browser." },
    ],
    seoTitle: "What are tokens? How ChatGPT-style models read text (interactive)",
    seoDescription:
      "Type any sentence and watch it split into tokens and ID numbers. Learn subwords, vocabularies and context windows. Free interactive lesson, ages 9+.",
    recap: [
      { q: "Why split words into pieces?", a: "A small fixed vocabulary can then spell any word, even new ones." },
      { q: "What does the model actually see?", a: "Token ID numbers." },
      { q: "4,000 tokens is roughly how many English words?", a: "About 3,000 (× 0.75)." },
    ],
  },
  {
    slug: "next-word-machine",
    episode: 6,
    title: "Next-Word Machine",
    sfx: "BLAH!",
    bigIdea: "A language model guesses the next word from patterns.",
    summary:
      "Count which word follows which, turn the counts into probabilities, and generate sentences that sound almost right. Then turn the temperature knob and hear the difference.",
    accent: "pink",
    ages: "10+",
    minutes: 12,
    objectives: [
      "Count word pairs (bigrams) in a text",
      "Turn counts into next-word probabilities",
      "Generate text greedily and by sampling",
      "Explain what temperature changes",
    ],
    glossary: [
      { term: "Language model", def: "A program that gives probabilities for the next token." },
      { term: "Bigram", def: "A pair of words that appear one after the other." },
      { term: "Probability", def: "How likely something is, from 0 (never) to 1 (always)." },
      { term: "Greedy decoding", def: "Always pick the most likely next word." },
      { term: "Sampling", def: "Pick the next word at random, weighted by probability." },
      { term: "Temperature", def: "Low: safer, repetitive picks. High: more surprising picks." },
    ],
    formula: "P(next | word) = count(word → next) ÷ count(word → anything)",
    code: `from collections import Counter, defaultdict
import random

text = "the robot can sing . the robot can dance . the cat can sing ."
words = text.split()
nxt = defaultdict(Counter)
for a, b in zip(words, words[1:]):
    nxt[a][b] += 1

print(nxt["can"])  # Counter({'sing': 2, 'dance': 1})

def generate(word, n=6):
    out = [word]
    for _ in range(n):
        options = nxt[out[-1]]
        if not options:
            break
        out.append(random.choices(list(options), weights=list(options.values()))[0])
    return " ".join(out)

print(generate("the"))`,
    furtherReading: [
      { title: "Neural Networks: Zero to Hero, makemore (Karpathy)", url: "https://karpathy.ai/zero-to-hero.html", note: "Starts with exactly this bigram model, then builds GPT." },
      { title: "The Illustrated Transformer (Jay Alammar)", url: "https://jalammar.github.io/illustrated-transformer/", note: "How real models look at all previous words at once." },
      { title: "Transformer Explainer", url: "https://poloclub.github.io/transformer-explainer/", note: "Change the temperature of a real GPT-2 in the browser." },
    ],
    seoTitle: "How does ChatGPT predict the next word? Build a mini language model",
    seoDescription:
      "Count word pairs, turn them into probabilities and generate sentences with a tiny language model you control. Free interactive AI lesson, ages 10+.",
    recap: [
      { q: "What does a language model predict?", a: "The probability of each possible next token." },
      { q: "Greedy decoding always picks…", a: "The single most likely next word." },
      { q: "Higher temperature makes text…", a: "More random and surprising." },
    ],
  },
  {
    slug: "word-map",
    episode: 7,
    title: "Word Map",
    sfx: "WHOA!",
    bigIdea: "Meaning becomes position: similar words live close together.",
    summary:
      "Drop words onto a meaning map, find nearest neighbours, and do arithmetic with meaning: king − man + woman lands on queen. This is how AI stores what words mean.",
    accent: "blue",
    ages: "11+",
    minutes: 12,
    objectives: [
      "Describe a word embedding as a point (vector)",
      "Use distance to measure similarity",
      "Find nearest neighbours",
      "Solve analogies with vector arithmetic",
      "Compute a dot product",
    ],
    glossary: [
      { term: "Embedding", def: "A list of numbers (a vector) that stands for a word's meaning." },
      { term: "Vector", def: "An arrow, or a list of numbers like (3, 5)." },
      { term: "Distance", def: "How far apart two points are: √(Δx² + Δy²)." },
      { term: "Nearest neighbour", def: "The point closest to a given point." },
      { term: "Dot product", def: "Multiply matching numbers and add: a high value means similar direction." },
    ],
    formula: "distance = √((x₁−x₂)² + (y₁−y₂)²)      king − man + woman ≈ queen      a·b = a₁b₁ + a₂b₂",
    code: `import numpy as np

vec = {"man": np.array([6, 5.5]), "woman": np.array([6, 7.5]),
       "king": np.array([8.5, 5.5]), "queen": np.array([8.5, 7.5]),
       "boy": np.array([4.5, 5.5]), "girl": np.array([4.5, 7.5])}

target = vec["king"] - vec["man"] + vec["woman"]
nearest = min(vec, key=lambda w: np.linalg.norm(vec[w] - target))
print(target, nearest)  # [8.5 7.5] queen`,
    furtherReading: [
      { title: "Dive into Deep Learning: word embeddings", url: "https://d2l.ai/", note: "Free online textbook with runnable code." },
      { title: "CS224n: NLP with Deep Learning (Stanford)", url: "https://web.stanford.edu/class/cs224n/", note: "Lecture 1 is word vectors. Adults." },
      { title: "Hugging Face LLM Course", url: "https://huggingface.co/learn/llm-course", note: "Use real embedding models. Teens and adults." },
    ],
    seoTitle: "Word embeddings explained: king − man + woman = queen (interactive)",
    seoDescription:
      "Place words on a meaning map, find nearest neighbours and do maths with meaning. An interactive guide to embeddings for ages 11 and up.",
    recap: [
      { q: "Similar words on the map are…", a: "Close together." },
      { q: "king − man + woman ≈ ?", a: "queen." },
      { q: "Real embeddings have how many numbers?", a: "Hundreds or thousands, not just 2." },
    ],
  },
];

export const labBySlug = (slug: string): LabInfo | undefined => LABS.find((l) => l.slug === slug);

export function nextLab(slug: LabSlug): LabInfo | undefined {
  const i = LABS.findIndex((l) => l.slug === slug);
  return i >= 0 ? LABS[i + 1] : undefined;
}
