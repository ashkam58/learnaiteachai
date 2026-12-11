import type { Module } from "./types";

export const m5: Module = {
  slug: "feature-engineering",
  n: 5,
  title: "Feature Engineering",
  short: "Turn raw numbers, text, categories and images into features models love.",
  description:
    "Good features beat fancy models. Learn binning, log transforms and interactions, bag-of-words and tf-idf for text, hashing and counting for huge categories, k-means features, and how deep networks learn image features.",
  seoTitle: "Feature engineering for machine learning: text, categorical, numeric and image features",
  ages: "15+ and adults",
  weeks: 3,
  accent: "yellow",
  books: ["zheng-feature-eng", "muller-intro-ml"],
  outcomes: [
    "Transform numeric features to suit linear and tree models",
    "Represent text with bag-of-words, n-grams and tf-idf",
    "Handle categories with millions of values",
    "Add non-linear features with clustering and reuse deep-learning features",
  ],
  project: { title: "Review sentiment model", brief: "Build a sentiment classifier for product reviews: compare bag-of-words, bigrams and tf-idf, then explain which words push a review positive or negative." },
  lessons: [
    {
      slug: "numeric-features",
      title: "Numeric features: bins, logs and interactions",
      minutes: 20,
      summary: "Binarise, bin, log-transform and combine numeric features so simple models can capture curved relationships.",
      why: "A linear model can only draw straight lines. The right transforms let it fit curves and thresholds.",
      ideas: [
        { h: "Magnitude matters", p: "Counts like views or followers span several orders of magnitude. log1p(x) squashes them into a usable range." },
        { h: "Binning", p: "Fixed-width or quantile bins turn a number into a category, letting a linear model learn a different effect per range." },
        { h: "Interactions and polynomials", p: "Products like a·b or squares like a² let linear models capture effects that depend on two features together." },
        { h: "Mind the explosion", p: "Degree-2 polynomials on 100 features give over 5,000 columns; add them selectively." },
      ],
      code: {
        title: "log1p, bins and polynomials",
        src: `import numpy as np
from sklearn.preprocessing import PolynomialFeatures

views = np.array([3, 40, 500, 8000])
print(np.log1p(views).round(2))
print(np.digitize(views, bins=[10, 100, 1000]))   # 4 magnitude bins

X = np.array([[2, 3]])
poly = PolynomialFeatures(degree=2, include_bias=False)
print(poly.fit_transform(X), poly.get_feature_names_out(["a", "b"]))`,
        output: `[1.39 3.71 6.22 8.99]
[0 1 2 3]
[[2. 3. 4. 6. 9.]] ['a' 'b' 'a^2' 'a b' 'b^2']`,
      },
      mistakes: [
        "Log-transforming values that can be zero or negative (use log1p, or shift).",
        "Adding every possible interaction and overfitting.",
        "Binning before splitting, using quantiles from the test set.",
      ],
      tryIt: "Fit a linear regression to y = x² with and without PolynomialFeatures and compare R².",
      refs: [
        { book: "zheng-feature-eng", where: "Ch. 2 Fancy Tricks with Simple Numbers" },
        { book: "muller-intro-ml", where: "Ch. 4 Binning; Interactions and Polynomials; Univariate Nonlinear Transformations" },
      ],
      quiz: [
        { q: "What is log₁₀(10,000)?", answer: 4, why: "10⁴ = 10,000." },
        { q: "Degree-2 polynomial features of (a, b), without the bias term, are…", options: ["a, b, a², ab, b²", "a², b²", "a, b, ab", "1, a, b"], why: "All terms up to total degree 2." },
        { q: "Why bin a numeric feature?", options: ["To let simple models capture non-linear effects or reduce noise", "To make it bigger", "To remove missing values", "To encrypt it"], why: "Each bin can get its own weight." },
        { q: "What does np.digitize([5, 50, 500], bins=[10, 100]) return?", options: ["[0, 1, 2]", "[1, 2, 3]", "[0, 0, 1]", "[1, 1, 2]"], why: "5 is below 10 (bin 0), 50 is between 10 and 100 (bin 1), 500 is above 100 (bin 2)." },
      ],
    },
    {
      slug: "bag-of-words",
      title: "Text as features: bag-of-words and n-grams",
      minutes: 20,
      summary: "Tokenise text, count words into a sparse matrix, remove stop words, and keep a little word order with n-grams.",
      why: "Search, spam filters and sentiment models all start by turning text into numbers. It is also the ancestor of today's token-based language models.",
      ideas: [
        { h: "Tokenise, then count", p: "CountVectorizer splits text into tokens, builds a vocabulary and counts each token per document." },
        { h: "Sparse matrices", p: "Most documents use few of the vocabulary's words, so the matrix is mostly zeros and stored sparsely." },
        { h: "Stop words and frequency limits", p: "Dropping very common words (the, and) or very rare ones shrinks the vocabulary." },
        { h: "n-grams keep some order", p: "Bigrams like 'not good' let a model tell it apart from 'good'." },
      ],
      code: {
        title: "Counting words",
        src: `from sklearn.feature_extraction.text import CountVectorizer

docs = ["the robot sings", "the robot dances and the cat sings"]
cv = CountVectorizer()
X = cv.fit_transform(docs)
print(cv.get_feature_names_out())
print(X.toarray())

bigrams = CountVectorizer(ngram_range=(2, 2)).fit(docs)
print(bigrams.get_feature_names_out()[:3])`,
        output: `['and' 'cat' 'dances' 'robot' 'sings' 'the']
[[0 0 0 1 1 1]
 [1 1 1 1 1 2]]
['and the' 'cat sings' 'dances and']`,
      },
      mistakes: [
        "Fitting the vectorizer on test documents.",
        "Removing 'not' as a stop word in a sentiment task.",
        "Using huge n-gram ranges on small datasets.",
      ],
      tryIt: "Vectorise 5 sentences you write, then find which word appears in the most documents.",
      lab: "token-chopper",
      refs: [
        { book: "zheng-feature-eng", where: "Ch. 3 Text Data: Flattening, Filtering, and Chunking" },
        { book: "muller-intro-ml", where: "Ch. 7 Bag of Words; Stopwords; n-Grams" },
      ],
      quiz: [
        { q: "Bag-of-words throws away…", options: ["word order", "word counts", "the vocabulary", "all words"], why: "Only counts are kept: 'dog bites man' and 'man bites dog' look identical." },
        { q: "A vocabulary of 10,000 words and 3 documents gives a count matrix with how many columns?", answer: 10000, why: "One column per vocabulary word." },
        { q: "Which helps a sentiment model tell 'not good' from 'good'?", options: ["Bigrams (n-grams)", "Removing stop words", "Lowercasing", "Sorting words"], why: "The pair 'not good' becomes its own feature." },
        { q: "Stemming turns 'running' and 'runs' into…", options: ["a shared root like 'run'", "their synonyms", "numbers", "their translations"], why: "Stemming chops endings so related forms share one token." },
      ],
    },
    {
      slug: "tf-idf",
      title: "Tf-idf and text similarity",
      minutes: 15,
      summary: "Weight words by how informative they are, normalise documents, and compare them with cosine similarity.",
      why: "Tf-idf powered search engines for decades and is still a strong, explainable baseline next to embeddings.",
      ideas: [
        { h: "Term frequency", p: "How often a word appears in this document." },
        { h: "Inverse document frequency", p: "log(N ÷ df): words found in few documents get a high weight, words found everywhere get a low one." },
        { h: "Normalise", p: "Each document vector is scaled to length 1, so long documents don't win just by being long." },
        { h: "Cosine similarity", p: "The dot product of two normalised vectors: 1 means same direction (very similar), 0 means nothing in common." },
      ],
      code: {
        title: "The most distinctive words",
        src: `from sklearn.feature_extraction.text import TfidfVectorizer

docs = ["python for data science", "python for web apps", "data cleaning tips"]
tfidf = TfidfVectorizer()
X = tfidf.fit_transform(docs)
vocab = tfidf.get_feature_names_out()
row = X[0].toarray().ravel()
for word, score in sorted(zip(vocab, row), key=lambda p: -p[1])[:3]:
    print(word, round(float(score), 3))`,
        output: `science 0.605
data 0.46
for 0.46`,
      },
      mistakes: [
        "Comparing raw counts instead of normalised vectors.",
        "Re-fitting the vectorizer for every new query instead of using transform.",
        "Expecting tf-idf to know synonyms (it doesn't: that's what embeddings are for).",
      ],
      tryIt: "Build a mini search engine: rank 10 documents by cosine similarity to a query.",
      lab: "word-map",
      refs: [
        { book: "zheng-feature-eng", where: "Ch. 4 The Effects of Feature Scaling: From Bag-of-Words to Tf-Idf" },
        { book: "muller-intro-ml", where: "Ch. 7 Rescaling the Data with tf–idf" },
      ],
      quiz: [
        { q: "N = 1,000 documents and a word appears in 10 of them. With idf = log₁₀(N ÷ df), what is its idf?", answer: 2, why: "log₁₀(1000 ÷ 10) = log₁₀(100) = 2." },
        { q: "A word that appears in every document gets an idf…", options: ["at its minimum: it helps least", "at its maximum", "of exactly 1 always", "that is negative"], why: "N ÷ df = 1, and log(1) = 0 (scikit-learn adds smoothing, but it is still the smallest)." },
        { q: "Tf-idf mainly fixes which bag-of-words problem?", options: ["Very common words dominating the counts", "Missing values", "Word order", "Spelling mistakes"], why: "Common words get down-weighted." },
        { q: "What is the cosine similarity of two identical non-zero vectors?", answer: 1, why: "They point in exactly the same direction." },
      ],
    },
    {
      slug: "categorical-at-scale",
      title: "Categorical variables at scale: hashing and counting",
      minutes: 15,
      summary: "When a category has millions of values (users, products, websites), replace one-hot with feature hashing or bin counting.",
      why: "Ad click prediction and recommendation systems live on huge categorical features.",
      ideas: [
        { h: "One-hot breaks at scale", p: "Millions of IDs mean millions of sparse columns, and any new ID is unknown at prediction time." },
        { h: "Feature hashing", p: "Hash each category into a fixed number of columns (say 2²⁰). Collisions happen but rarely hurt, and memory stays fixed." },
        { h: "Bin counting / target statistics", p: "Replace a category with numbers about it, such as how often it led to a click (click-through rate)." },
        { h: "Avoid leakage", p: "Compute those statistics on training folds only, or the feature secretly contains the answer." },
      ],
      code: {
        title: "Hashing and click-through rates",
        src: `from sklearn.feature_extraction import FeatureHasher

ads = [{"site": "news.example"}, {"site": "games.example"}, {"site": "news.example"}]
hasher = FeatureHasher(n_features=8, input_type="dict")
X = hasher.transform(ads).toarray()
print(X.shape, bool((X[0] == X[2]).all()))

clicks = {"news.example": (30, 1000), "games.example": (5, 400)}   # (clicks, views)
ctr = {site: c / v for site, (c, v) in clicks.items()}
print(ctr)`,
        output: `(3, 8) True
{'news.example': 0.03, 'games.example': 0.0125}`,
      },
      mistakes: [
        "Target-encoding with statistics that include the row being predicted.",
        "Choosing a tiny hash size so most categories collide.",
        "Forgetting rare categories: smooth counts towards the overall average.",
      ],
      tryIt: "Compare one-hot and hashing (n_features = 32, 256, 4096) on a column with 1,000 distinct values.",
      refs: [
        { book: "zheng-feature-eng", where: "Ch. 5 Categorical Variables: Counting Eggs in the Age of Robotic Chickens" },
      ],
      quiz: [
        { q: "A column has 2 million distinct user IDs. Why is one-hot encoding a problem?", options: ["Millions of sparse columns, and new IDs are unknown", "IDs are numbers already", "It makes training too accurate", "One-hot only works on text"], why: "Memory, speed and unseen values all suffer." },
        { q: "Feature hashing with n_features=1024 always produces how many columns?", answer: 1024, why: "The width is fixed no matter how many categories exist." },
        { q: "Bin counting replaces a category with…", options: ["statistics about it, such as its click-through rate", "a random number", "its first letter", "a one-hot vector"], why: "The count or rate summarises how the category behaves." },
        { q: "Target-based statistics must be computed…", options: ["on training folds only", "on the test set", "after deployment", "on all data at once"], why: "Otherwise the feature leaks the label." },
      ],
    },
    {
      slug: "kmeans-features",
      title: "PCA and k-means as feature builders",
      minutes: 20,
      summary: "Stack an unsupervised model under a supervised one: k-means distances and PCA components as new features.",
      why: "Clustering features can give a simple linear model the power to separate curved, tangled classes.",
      ideas: [
        { h: "Model stacking", p: "Fit an unsupervised model first, then feed its outputs (cluster distances, components) to the supervised model." },
        { h: "k-means distances", p: "The distance to each of k centres tells the model where a point sits locally, which is non-linear information." },
        { h: "Fit on train only", p: "The unsupervised step is part of the model: fit it inside the pipeline." },
      ],
      code: {
        title: "A linear model learns the moons",
        src: `from sklearn.cluster import KMeans
from sklearn.datasets import make_moons
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline, make_union
from sklearn.preprocessing import FunctionTransformer

X, y = make_moons(n_samples=400, noise=0.15, random_state=0)
plain = cross_val_score(LogisticRegression(), X, y, cv=5).mean()
stacked = make_pipeline(
    make_union(FunctionTransformer(), KMeans(n_clusters=10, n_init=10, random_state=0)),
    LogisticRegression(max_iter=1000),
)
print(round(plain, 2), round(cross_val_score(stacked, X, y, cv=5).mean(), 2))`,
        output: "0.87 0.95",
      },
      mistakes: [
        "Fitting k-means on all data before cross-validation.",
        "Picking k so large that each cluster holds one point.",
        "Forgetting to scale features before k-means.",
      ],
      tryIt: "Plot the cross-validated score for k = 2, 5, 10, 20 and 50.",
      refs: [
        { book: "zheng-feature-eng", where: "Ch. 7 Nonlinear Featurization via K-Means Model Stacking" },
        { book: "muller-intro-ml", where: "Ch. 3 Clustering; Dimensionality Reduction" },
      ],
      quiz: [
        { q: "Adding k-means distances helps a linear model because…", options: ["they give it local, non-linear information", "they remove noise completely", "they scale the data", "they label the data"], why: "A straight line in distance-space can be a curve in the original space." },
        { q: "k-means with k = 10, using transform() distances, adds how many features?", answer: 10, why: "One distance per centre." },
        { q: "Why fit k-means on training data only?", options: ["Fitting on test data leaks information", "k-means can't read test data", "It is faster", "It changes k"], why: "It is part of the model." },
        { q: "PCA before a model helps most when the features are…", options: ["many and highly correlated", "few and independent", "text", "already one-hot"], why: "Correlated features compress well into fewer components." },
      ],
    },
    {
      slug: "image-features",
      title: "Image features and deep learning",
      minutes: 15,
      summary: "From raw pixels to edge filters to features learned by convolutional networks, and reusing them with transfer learning.",
      why: "Vision models power phone cameras, medical scans and self-driving cars. Knowing what their features are demystifies them.",
      ideas: [
        { h: "Pixels are fragile features", p: "Shift an object by a few pixels and every raw pixel value changes." },
        { h: "Hand-made features", p: "Filters that detect edges and gradients (like HOG) were the state of the art before deep learning." },
        { h: "Learned features", p: "A CNN's early layers learn edge detectors; deeper layers learn parts and whole objects." },
        { h: "Transfer learning", p: "Take a network trained on millions of images and reuse its features for your small dataset." },
      ],
      code: {
        title: "A vertical-edge filter by hand",
        src: `import numpy as np

img = np.zeros((5, 5)); img[:, 2:] = 1.0      # dark left, bright right
kernel = np.array([[-1, 0, 1]] * 3)
out = np.array([[(img[r:r+3, c:c+3] * kernel).sum() for c in range(3)]
                for r in range(3)])
print(out)`,
        output: `[[3. 3. 0.]
 [3. 3. 0.]
 [3. 3. 0.]]`,
      },
      mistakes: [
        "Training a huge network from scratch on 200 images.",
        "Feeding images of different sizes without resizing.",
        "Forgetting to normalise pixel values the way the pretrained model expects.",
      ],
      tryIt: "Change the kernel to detect horizontal edges and predict the output before running it.",
      lab: "how-computers-see",
      refs: [
        { book: "zheng-feature-eng", where: "Ch. 8 Automating the Featurizer: Image Feature Extraction and Deep Learning" },
      ],
      quiz: [
        { q: "A 28×28 grayscale image, flattened, gives how many features?", answer: 784, why: "28 × 28 = 784 pixels." },
        { q: "Early layers of a CNN tend to detect…", options: ["edges and simple textures", "whole faces", "words", "colours of the whole image only"], why: "Complex shapes are built from simple ones deeper in the network." },
        { q: "Transfer learning means…", options: ["reusing features from a model trained on a big dataset", "copying test data into training", "moving a model to a new server", "translating labels"], why: "You fine-tune or reuse a pretrained network." },
        { q: "Why are raw pixels weak features for a linear model?", options: ["Moving the object a few pixels changes every feature", "Pixels are text", "There are too few of them", "They are always zero"], why: "The model sees a completely different input for the same object." },
      ],
    },
  ],
};
