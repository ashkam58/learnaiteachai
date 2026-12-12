import { LABS } from "@/labs/registry";
import { lessonBySlug, lessonPath } from "./curriculum";

export interface GlossaryTerm {
  term: string;
  def: string;
  /** Where it is taught, for internal linking. */
  href: string;
  where: string;
}

/** Terms from the curriculum, each linked to the lesson that teaches it. */
const CURRICULUM_TERMS: [term: string, def: string, lesson: string][] = [
  ["Artificial intelligence (AI)", "Computer systems that do tasks we link with intelligence, like recognising faces or writing text. Most of today's AI learns its rules from examples instead of following rules people wrote.", "what-is-ai"],
  ["Hallucination", "When an AI model, especially a chatbot, gives a fluent, confident answer that is false or made up.", "why-chatbots-make-things-up"],
  ["Data bias", "When a model works worse for some people or situations because its training data left them out or copied unfair past decisions.", "bias-comes-from-data"],
  ["Variable", "A name that refers to a value, like score = 10.", "variables-and-types"],
  ["Indentation", "The spaces at the start of a line. Python uses them to group the lines inside an if, for, while, def or class.", "control-flow"],
  ["Function", "A named, reusable block of code that takes inputs (parameters) and can return a result.", "functions"],
  ["Dictionary", "A collection of key → value pairs with fast lookup by key.", "lists-dicts-sets"],
  ["Class", "A blueprint for objects that bundles data (attributes) with behaviour (methods).", "classes-and-objects"],
  ["JSON", "A text format for structured data that almost every language can read and write.", "files-and-json"],
  ["Big-O notation", "A way to describe how running time grows with input size, such as O(n) or O(log n).", "big-o-analysis"],
  ["Stack", "A last-in, first-out collection: push on top, pop from the top.", "stacks-queues-deques"],
  ["Queue", "A first-in, first-out collection: add at the back, remove from the front.", "stacks-queues-deques"],
  ["Linked list", "A chain of nodes where each node points to the next one.", "linked-lists"],
  ["Recursion", "A function that solves a problem by calling itself on a smaller version of it, until a base case.", "recursion"],
  ["Dynamic programming", "Solving a problem by storing the answers to overlapping subproblems instead of recomputing them.", "dynamic-programming"],
  ["Hash table", "A structure that turns a key into an array index, giving near-instant lookups (Python's dict and set).", "searching-and-hashing"],
  ["Binary search", "Finding an item in sorted data by halving the search range each step: O(log n).", "searching-and-hashing"],
  ["Merge sort", "A divide-and-conquer sort that splits, sorts each half and merges them in O(n log n).", "sorting-algorithms"],
  ["Heap", "A tree where each parent is smaller (or larger) than its children; the basis of priority queues.", "trees-and-heaps"],
  ["Graph", "A set of nodes connected by edges, used for maps, networks and recommendations.", "graphs-bfs-dfs"],
  ["Breadth-first search", "Exploring a graph level by level; finds the path with the fewest edges.", "graphs-bfs-dfs"],
  ["Dijkstra's algorithm", "Finds the cheapest paths in a graph with non-negative edge weights using a priority queue.", "shortest-paths"],
  ["NumPy array", "A fast, fixed-type grid of numbers that supports whole-array maths.", "numpy-arrays"],
  ["Broadcasting", "NumPy's rule for combining arrays of different shapes by stretching size-1 dimensions.", "matrices-and-broadcasting"],
  ["Reshape", "Changing an array's shape without changing its data; the total size must stay the same.", "reshape-and-stack"],
  ["DataFrame", "A pandas table with labelled columns, each with its own type.", "pandas-dataframes"],
  ["CSV", "Comma-separated values: a plain-text table, one row per line.", "reading-writing-data"],
  ["dtype", "The data type of an array or column, such as int64, float64 or object (text).", "reading-writing-data"],
  ["groupby", "Splitting a table into groups, applying a summary to each and combining the results.", "groupby-missing-binning"],
  ["Data leakage", "When information from the test set or the future sneaks into training, making scores look better than reality.", "data-leakage"],
  ["Outlier", "A value far from the rest of the data, from a real rare event or an error.", "cleaning-and-outliers"],
  ["Imputation", "Filling in missing values, for example with the median or the most common category.", "missing-values"],
  ["Standardisation", "Rescaling a feature to mean 0 and standard deviation 1.", "feature-scaling"],
  ["One-hot encoding", "Turning a category into several 0/1 columns, one per possible value.", "encoding-categories"],
  ["Feature selection", "Keeping only the inputs that help the model, to reduce noise and overfitting.", "feature-selection"],
  ["Discretisation", "Cutting a numeric feature into bins (categories), with equal widths or equal counts.", "discretization"],
  ["PCA", "Principal component analysis: rotating data onto the directions of greatest variance to reduce dimensions.", "transforms-and-pca"],
  ["Log transform", "Applying log(x) to squash large values and make skewed data more symmetric.", "numeric-features"],
  ["Bag of words", "Representing text by counting how often each word appears, ignoring order.", "bag-of-words"],
  ["TF-IDF", "Word counts weighted down for words that appear in many documents, so distinctive words stand out.", "tf-idf"],
  ["Feature hashing", "Mapping many categories into a fixed number of buckets with a hash function.", "categorical-at-scale"],
  ["Supervised learning", "Learning from examples that come with the right answers (labels).", "supervised-learning"],
  ["Overfitting", "When a model memorises training data, noise included, and does worse on new data.", "supervised-learning"],
  ["k-nearest neighbours", "Predicting from the labels of the k most similar training examples.", "k-nearest-neighbours"],
  ["Linear regression", "Fitting a straight line (or plane) that minimises squared errors.", "linear-models"],
  ["Logistic regression", "A linear model that outputs probabilities for classification.", "linear-models"],
  ["Naive Bayes", "A fast classifier that combines word or feature probabilities using Bayes' rule.", "naive-bayes"],
  ["Decision tree", "A model that makes predictions by asking a sequence of yes/no questions about the features.", "trees-and-ensembles"],
  ["Random forest", "Many decision trees trained on random samples, voting together.", "trees-and-ensembles"],
  ["Regression tree", "A decision tree that predicts numbers: each leaf predicts the average of its training targets.", "regression-trees"],
  ["Support vector machine", "A classifier that finds the boundary with the widest margin between classes.", "support-vector-machines"],
  ["Kernel trick", "Letting a linear method draw curved boundaries by comparing points with a similarity function.", "support-vector-machines"],
  ["Neural network", "Layers of simple units (neurons) connected by weights, trained to map inputs to outputs.", "neural-networks"],
  ["Backpropagation", "Using the chain rule to work out how much each weight contributed to the error.", "training-neural-networks"],
  ["Epoch", "One full pass over the training data.", "training-neural-networks"],
  ["k-means", "Clustering that repeatedly assigns points to the nearest centre and moves each centre to its points' mean.", "clustering"],
  ["Cross-validation", "Scoring a model on several train/test splits (folds) to get a reliable estimate.", "cross-validation-grid-search"],
  ["Grid search", "Trying every combination of chosen hyperparameter values, scored with cross-validation.", "cross-validation-grid-search"],
  ["Precision", "Of the items predicted positive, the fraction that really are positive.", "evaluation-metrics"],
  ["Recall", "Of the truly positive items, the fraction the model found.", "evaluation-metrics"],
  ["Pipeline", "Chaining preprocessing steps and a model so they are fitted together and never leak test data.", "pipelines"],
  ["Token", "The unit a language model reads and writes: a word, part of a word or a character, each with an ID number.", "tokens-and-bpe"],
  ["Byte-pair encoding (BPE)", "Building a tokenizer by repeatedly merging the most frequent pair of neighbouring tokens.", "tokens-and-bpe"],
  ["Context window", "The maximum number of tokens a model can take in at once, prompt and answer together.", "tokens-and-bpe"],
  ["Embedding", "A list of numbers representing the meaning of a word or text, so similar meanings sit close together.", "embeddings-and-semantic-search"],
  ["Cosine similarity", "How closely two vectors point the same way: 1 = same direction, 0 = unrelated. Length doesn't matter.", "embeddings-and-semantic-search"],
  ["Semantic search", "Finding documents by meaning, comparing embeddings instead of matching keywords.", "embeddings-and-semantic-search"],
  ["Attention", "How a transformer lets each token weigh every other token (queries, keys, values and softmax) to gather context.", "attention"],
  ["Temperature", "A sampling setting: low values make a model's word choices predictable, high values make them more varied.", "sampling-temperature"],
  ["Top-p sampling", "Choosing the next token only from the smallest set of tokens whose probabilities add up to p.", "sampling-temperature"],
  ["Retrieval-augmented generation (RAG)", "Retrieving relevant passages and putting them in the prompt so the model answers from sources, with citations.", "retrieval-augmented-generation"],
  ["Tool calling", "A model returning a structured request (tool name and arguments) that your program runs, sending back the result.", "tool-calling-agents"],
  ["AI agent", "A loop where a model chooses tools, reads the results and repeats until the task is done, within limits you set.", "tool-calling-agents"],
  ["Prompt injection", "Instructions hidden in text a model reads (a message, web page or document) that try to override its real instructions.", "prompt-injection-guardrails"],
  ["Least privilege", "Giving a system only the data and tools it truly needs, so there is less to leak or misuse.", "prompt-injection-guardrails"],
];

export function allTerms(): GlossaryTerm[] {
  const seen = new Map<string, GlossaryTerm>();
  for (const [term, def, slug] of CURRICULUM_TERMS) {
    const found = lessonBySlug(slug);
    if (!found) continue;
    seen.set(term.toLowerCase(), { term, def, href: lessonPath(found.module.slug, slug), where: found.lesson.title });
  }
  for (const lab of LABS) {
    for (const g of lab.glossary) {
      const key = g.term.toLowerCase();
      if (!seen.has(key)) seen.set(key, { term: g.term, def: g.def, href: `/learn/${lab.slug}`, where: lab.title });
    }
  }
  return [...seen.values()].sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" }));
}

export const glossaryId = (term: string) => term.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
