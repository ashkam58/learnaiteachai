import type { BookId } from "./curriculum/types";

/**
 * Every chapter of the core books, mapped to the lessons that teach it here (Think Python is the Python Foundations spine).
 * Chapter titles come from each book's own table of contents (read from the PDFs on 12 Dec 2026).
 * Status is honest: "partly" means a lesson touches it but doesn't cover the whole chapter.
 */
export type CoverStatus = "covered" | "partly" | "planned" | "later";

export interface ChapterMap {
  ch: string;
  lessons: string[];
  status: CoverStatus;
  note?: string;
}

export interface BookMap {
  book: BookId;
  chapters: ChapterMap[];
}

export const BOOK_MAP: BookMap[] = [
  {
    book: "downey-thinkpython",
    chapters: [
      { ch: "1 Programming as a way of thinking", lessons: ["variables-and-types"], status: "covered", note: "Rebuilt as an interactive step lesson (pilot)." },
      { ch: "2 Variables and statements", lessons: ["variables-and-types"], status: "covered", note: "Rebuilt as an interactive step lesson (pilot)." },
      { ch: "3 Functions", lessons: ["functions"], status: "covered" },
      { ch: "4 Functions and interfaces (turtle drawing)", lessons: ["functions"], status: "partly", note: "We use our own visuals instead of turtle graphics." },
      { ch: "5 Conditionals and recursion", lessons: ["control-flow", "recursion"], status: "covered", note: "Conditionals rebuilt as an interactive step lesson (pilot)." },
      { ch: "6 Return values", lessons: ["functions"], status: "covered" },
      { ch: "7 Iteration and search", lessons: ["control-flow", "searching-and-hashing"], status: "covered", note: "Loops rebuilt as an interactive step lesson (pilot)." },
      { ch: "8 Strings and regular expressions", lessons: ["variables-and-types"], status: "partly", note: "Indexing and slicing are in; string methods and regular expressions are planned." },
      { ch: "9 Lists", lessons: ["lists-dicts-sets"], status: "covered" },
      { ch: "10 Dictionaries", lessons: ["lists-dicts-sets"], status: "covered" },
      { ch: "11 Tuples", lessons: ["lists-dicts-sets"], status: "partly", note: "Tuple unpacking and zip get their own lesson in the dense rebuild." },
      { ch: "12 Text analysis and generation", lessons: ["sampling-temperature"], status: "planned", note: "Planned as a word-counting and Markov text project that leads into language models." },
      { ch: "13 Files and databases", lessons: ["files-and-json"], status: "partly", note: "Files and JSON are in; a small SQLite database is planned." },
      { ch: "14 Classes and functions", lessons: ["classes-and-objects"], status: "covered" },
      { ch: "15 Classes and methods", lessons: ["classes-and-objects"], status: "covered" },
      { ch: "16 Classes and objects", lessons: ["classes-and-objects"], status: "partly", note: "Copying objects is planned." },
      { ch: "17 Inheritance", lessons: ["classes-and-objects"], status: "partly", note: "Introduced in one idea; a full lesson is planned." },
      { ch: "18 Python extras", lessons: ["control-flow"], status: "partly", note: "Comprehensions are in; generators, sets in depth and type hints are planned." },
      { ch: "19 Final thoughts", lessons: [], status: "later" },
    ],
  },
  {
    book: "miller-pythonds",
    chapters: [
      { ch: "Introduction: review of basic Python", lessons: ["variables-and-types", "control-flow", "functions", "lists-dicts-sets", "classes-and-objects"], status: "covered" },
      { ch: "Algorithm analysis", lessons: ["big-o-analysis"], status: "covered" },
      { ch: "Basic data structures: stacks, queues, deques", lessons: ["stacks-queues-deques"], status: "covered" },
      { ch: "Basic data structures: lists and linked lists", lessons: ["linked-lists"], status: "covered", note: "The ordered-list ADT is only mentioned." },
      { ch: "Recursion (stack frames, visualising, mazes)", lessons: ["recursion", "graphs-bfs-dfs"], status: "partly", note: "Maze exploration is planned as a recursion project." },
      { ch: "Sorting and searching", lessons: ["sorting-algorithms", "searching-and-hashing"], status: "covered" },
      { ch: "Trees and tree algorithms (heaps, traversals, BSTs)", lessons: ["trees-and-heaps"], status: "covered" },
      { ch: "JSON", lessons: ["files-and-json"], status: "covered" },
    ],
  },
  {
    book: "goodrich-dsa",
    chapters: [
      { ch: "1 Python primer", lessons: ["variables-and-types", "control-flow", "functions", "lists-dicts-sets", "files-and-json"], status: "partly", note: "Iterators and generators (1.8) and scopes (1.10) are planned." },
      { ch: "2 Object-oriented programming", lessons: ["classes-and-objects"], status: "partly", note: "Inheritance and shallow vs deep copying are planned." },
      { ch: "3 Algorithm analysis", lessons: ["big-o-analysis"], status: "covered" },
      { ch: "4 Recursion", lessons: ["recursion"], status: "covered" },
      { ch: "5 Array-based sequences", lessons: ["lists-dicts-sets", "big-o-analysis"], status: "partly", note: "Dynamic arrays and amortised cost are planned." },
      { ch: "6 Stacks, queues and deques", lessons: ["stacks-queues-deques"], status: "covered" },
      { ch: "7 Linked lists", lessons: ["linked-lists"], status: "covered" },
      { ch: "8 Trees", lessons: ["trees-and-heaps"], status: "covered" },
      { ch: "9 Priority queues", lessons: ["trees-and-heaps", "shortest-paths"], status: "covered" },
      { ch: "10 Maps, hash tables and skip lists", lessons: ["searching-and-hashing", "categorical-at-scale"], status: "partly", note: "Skip lists are left for later." },
      { ch: "11 Search trees (BST, AVL, splay, red-black)", lessons: ["trees-and-heaps"], status: "planned", note: "Balanced trees are planned." },
      { ch: "12 Sorting and selection", lessons: ["sorting-algorithms"], status: "covered" },
      { ch: "13 Text processing (pattern matching, DP, greedy, tries)", lessons: ["dynamic-programming"], status: "partly", note: "Tries, string matching and Huffman coding are planned." },
      { ch: "14 Graph algorithms", lessons: ["graphs-bfs-dfs", "shortest-paths"], status: "partly", note: "Topological sort and minimum spanning trees are planned." },
      { ch: "15 Memory management and B-trees", lessons: [], status: "later" },
    ],
  },
  {
    book: "klein-data-analysis",
    chapters: [
      { ch: "NumPy: creating arrays, dtype, numerical operations", lessons: ["numpy-arrays"], status: "covered" },
      { ch: "NumPy: concatenating, flattening, adding dimensions", lessons: ["reshape-and-stack"], status: "covered" },
      { ch: "Random numbers, probability, synthetic test data", lessons: ["random-and-probability"], status: "covered" },
      { ch: "Boolean indexing", lessons: ["numpy-arrays", "pandas-dataframes"], status: "covered" },
      { ch: "Matrix multiplication, dot and cross product", lessons: ["matrices-and-broadcasting"], status: "covered" },
      { ch: "Reading and writing data files", lessons: ["reading-writing-data"], status: "covered" },
      { ch: "Matplotlib (format, spines, legends, subplots, gridspec, histograms, contours)", lessons: ["plotting-matplotlib"], status: "partly", note: "One lesson covers the basics; a charts deep-dive is planned." },
      { ch: "Pandas: data structures, accessing and changing values", lessons: ["pandas-dataframes"], status: "covered" },
      { ch: "Pandas: groupby", lessons: ["groupby-missing-binning"], status: "covered" },
      { ch: "Dealing with NaN", lessons: ["groupby-missing-binning", "missing-values"], status: "covered" },
      { ch: "Binning in Python and pandas", lessons: ["groupby-missing-binning", "discretization"], status: "covered" },
      { ch: "Expenses and income worked examples", lessons: [], status: "planned", note: "Planned as a guided pandas project." },
    ],
  },
  {
    book: "brownlee-data-prep",
    chapters: [
      { ch: "Foundation: data preparation, and doing it without leakage", lessons: ["data-leakage"], status: "covered" },
      { ch: "Basic cleaning; outlier identification and removal", lessons: ["cleaning-and-outliers"], status: "covered" },
      { ch: "Missing data: marking, statistical imputation", lessons: ["missing-values"], status: "covered" },
      { ch: "KNN and iterative imputation", lessons: ["missing-values"], status: "partly", note: "Mentioned; a full lesson is planned." },
      { ch: "Feature selection: categorical and numerical inputs, numerical output", lessons: ["feature-selection"], status: "covered" },
      { ch: "RFE and feature importance", lessons: ["feature-selection", "trees-and-ensembles"], status: "partly" },
      { ch: "Scaling numerical data, including data with outliers", lessons: ["feature-scaling"], status: "covered" },
      { ch: "Encoding categorical data", lessons: ["encoding-categories"], status: "covered" },
      { ch: "Making distributions more Gaussian; changing distributions", lessons: ["transforms-and-pca"], status: "covered" },
      { ch: "Numerical to categorical (discretisation)", lessons: ["discretization"], status: "covered" },
      { ch: "Deriving new input variables (polynomials)", lessons: ["numeric-features"], status: "covered" },
      { ch: "Transforming numerical and categorical data together", lessons: ["pipelines"], status: "covered" },
      { ch: "Transforming the target in regression; saving transforms", lessons: [], status: "planned" },
      { ch: "Dimensionality reduction: PCA", lessons: ["transforms-and-pca"], status: "covered" },
      { ch: "Dimensionality reduction: LDA and SVD", lessons: ["transforms-and-pca"], status: "partly", note: "SVD appears in the PCA exercise; LDA is planned." },
    ],
  },
  {
    book: "zheng-feature-eng",
    chapters: [
      { ch: "1 The machine learning pipeline", lessons: ["supervised-learning", "pipelines"], status: "covered" },
      { ch: "2 Fancy tricks with simple numbers (counts, logs, scaling, interactions, selection)", lessons: ["numeric-features", "feature-scaling", "feature-selection"], status: "covered" },
      { ch: "3 Text data: flattening, filtering and chunking", lessons: ["bag-of-words"], status: "covered" },
      { ch: "4 From bag-of-words to tf-idf", lessons: ["tf-idf"], status: "covered" },
      { ch: "5 Categorical variables (encoding, hashing, bin counting)", lessons: ["encoding-categories", "categorical-at-scale"], status: "covered" },
      { ch: "6 Dimensionality reduction with PCA", lessons: ["transforms-and-pca"], status: "covered" },
      { ch: "7 Nonlinear featurisation via k-means", lessons: ["kmeans-features"], status: "covered" },
      { ch: "8 Image feature extraction and deep learning", lessons: ["image-features"], status: "covered" },
      { ch: "9 Building an academic paper recommender", lessons: [], status: "planned", note: "Planned: recommender systems project." },
      { ch: "A Linear modelling and linear algebra basics", lessons: ["linear-models", "matrices-and-broadcasting"], status: "covered" },
    ],
  },
  {
    book: "muller-intro-ml",
    chapters: [
      { ch: "1 Introduction: a first application (iris)", lessons: ["supervised-learning"], status: "covered" },
      { ch: "2 Supervised learning: generalisation, overfitting", lessons: ["supervised-learning", "k-nearest-neighbours"], status: "covered" },
      { ch: "2 Supervised algorithms (kNN, linear, naive Bayes, trees, ensembles, SVMs, neural nets)", lessons: ["k-nearest-neighbours", "linear-models", "naive-bayes", "trees-and-ensembles", "support-vector-machines", "neural-networks"], status: "covered" },
      { ch: "2 Uncertainty estimates from classifiers", lessons: ["evaluation-metrics"], status: "partly", note: "Calibration and probability thresholds are planned." },
      { ch: "3 Preprocessing and scaling", lessons: ["feature-scaling"], status: "covered" },
      { ch: "3 Dimensionality reduction and manifold learning (PCA, NMF, t-SNE)", lessons: ["transforms-and-pca"], status: "partly", note: "NMF and t-SNE are planned." },
      { ch: "3 Clustering (k-means, agglomerative, DBSCAN)", lessons: ["clustering"], status: "partly", note: "Agglomerative clustering and DBSCAN are planned." },
      { ch: "4 Representing data and engineering features", lessons: ["encoding-categories", "discretization", "numeric-features", "feature-selection"], status: "covered" },
      { ch: "5 Model evaluation and improvement (CV, grid search, metrics)", lessons: ["cross-validation-grid-search", "evaluation-metrics"], status: "covered" },
      { ch: "6 Algorithm chains and pipelines", lessons: ["pipelines"], status: "covered" },
      { ch: "7 Working with text (bag of words, tf-idf, n-grams)", lessons: ["bag-of-words", "tf-idf", "tokens-and-bpe"], status: "covered" },
      { ch: "7 Stemming, lemmatisation, topic modelling", lessons: [], status: "planned" },
      { ch: "8 Wrapping up: from prototype to production, testing", lessons: ["pipelines"], status: "planned", note: "Planned: shipping and testing a model." },
    ],
  },
  {
    book: "klein-python-ml",
    chapters: [
      { ch: "Machine learning terminology; representing data", lessons: ["supervised-learning"], status: "covered" },
      { ch: "Visualising data (iris features, scatterplot matrices)", lessons: ["plotting-matplotlib"], status: "partly" },
      { ch: "Datasets in scikit-learn (iris, digits)", lessons: ["supervised-learning", "pipelines"], status: "covered" },
      { ch: "From dividing lines to neural networks", lessons: ["linear-models", "neural-networks"], status: "covered" },
      { ch: "Neural network structure, weights and matrices; running a network", lessons: ["neural-networks"], status: "covered" },
      { ch: "Backpropagation and training (bias nodes, hidden layers, epochs)", lessons: ["training-neural-networks"], status: "covered" },
      { ch: "Softmax as activation function", lessons: ["sampling-temperature", "attention"], status: "covered" },
      { ch: "Confusion matrix", lessons: ["evaluation-metrics"], status: "covered" },
      { ch: "A neural network for the digits dataset", lessons: ["training-neural-networks"], status: "partly" },
      { ch: "Naive Bayes classifier", lessons: ["naive-bayes"], status: "covered" },
      { ch: "Regression trees (maths, from scratch, scikit-learn)", lessons: ["regression-trees"], status: "covered" },
      { ch: "TensorFlow", lessons: [], status: "planned", note: "Planned: your first network in a deep-learning framework." },
    ],
  },
];

/** What we build next, in order: each closes a gap in the map above. */
export const NEXT_LESSONS: { title: string; module: number; from: string }[] = [
  { title: "Iterators, generators and scope", module: 1, from: "Goodrich 1.8, 1.10" },
  { title: "Inheritance and copying objects", module: 1, from: "Goodrich 2.4, 2.6" },
  { title: "Dynamic arrays and amortised cost", module: 2, from: "Goodrich 5.3" },
  { title: "Tries, string matching and Huffman coding", module: 2, from: "Goodrich 13" },
  { title: "Topological sort and minimum spanning trees", module: 2, from: "Goodrich 14.5, 14.7" },
  { title: "Balanced search trees", module: 2, from: "Goodrich 11" },
  { title: "Charts that explain: a Matplotlib deep-dive", module: 3, from: "Klein, Data Analysis (Matplotlib chapters)" },
  { title: "KNN and iterative imputation", module: 4, from: "Brownlee, Data Cleaning" },
  { title: "Transforming the target and saving pipelines", module: 4, from: "Brownlee, Advanced Transforms" },
  { title: "Probability, calibration and thresholds", module: 6, from: "Müller & Guido ch. 2" },
  { title: "t-SNE, NMF, DBSCAN and hierarchical clustering", module: 6, from: "Müller & Guido ch. 3" },
  { title: "Topic modelling", module: 6, from: "Müller & Guido ch. 7" },
  { title: "Your first network in a deep-learning framework", module: 6, from: "Klein, Python and ML (TensorFlow)" },
  { title: "Shipping and testing a model", module: 6, from: "Müller & Guido ch. 8" },
  { title: "Project: a recommender system", module: 5, from: "Zheng & Casari ch. 9" },
  { title: "Pretraining and fine-tuning a small language model", module: 7, from: "Raschka, Build a Large Language Model (From Scratch): pretraining and fine-tuning chapters" },
  { title: "Evaluating AI systems", module: 7, from: "Huyen, AI Engineering: evaluation chapters" },
];
