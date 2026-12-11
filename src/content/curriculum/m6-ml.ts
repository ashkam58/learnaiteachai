import type { Module } from "./types";

export const m6: Module = {
  slug: "machine-learning-scikit-learn",
  n: 6,
  title: "Machine Learning with scikit-learn",
  short: "Supervised and unsupervised learning, evaluation, tuning and pipelines.",
  description:
    "Build, evaluate and tune real models: k-nearest neighbours, linear and logistic regression, naive Bayes, trees and ensembles, neural networks and clustering, then cross-validation, grid search, metrics and production-ready pipelines.",
  seoTitle: "Machine learning with Python and scikit-learn: free course with quizzes",
  ages: "15+ and adults",
  weeks: 5,
  accent: "blue",
  books: ["muller-intro-ml", "klein-python-ml"],
  outcomes: [
    "Frame problems as classification, regression or clustering",
    "Train and compare the main families of models",
    "Evaluate honestly with cross-validation and the right metric",
    "Ship a reproducible pipeline from raw data to prediction",
  ],
  project: { title: "End-to-end prediction service", brief: "Pick a public tabular dataset, build a pipeline with preprocessing and two candidate models, tune with grid search, report precision/recall honestly, and save the final pipeline with joblib." },
  lessons: [
    {
      slug: "supervised-learning",
      title: "Supervised learning, generalisation and overfitting",
      minutes: 20,
      summary: "Classification vs regression, training vs test data, and how model complexity trades underfitting against overfitting.",
      why: "Every supervised model is judged on one thing: how well it does on data it has never seen.",
      ideas: [
        { h: "Classification or regression?", p: "Predicting a category (spam / not spam) is classification; predicting a number (price) is regression." },
        { h: "Generalisation", p: "The goal is good performance on new data, so we hold out a test set the model never trains on." },
        { h: "Underfitting and overfitting", p: "Too simple: poor on train and test. Too complex: perfect on train, worse on test. The sweet spot is in between." },
        { h: "More data helps complex models", p: "With more examples, a flexible model can learn real patterns instead of memorising noise." },
      ],
      code: {
        title: "Tree depth: too shallow, about right, too deep",
        src: `from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = load_wine(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=42, stratify=y)
for depth in (1, 3, None):
    tree = DecisionTreeClassifier(max_depth=depth, random_state=0).fit(X_tr, y_tr)
    print(depth, round(tree.score(X_tr, y_tr), 2), round(tree.score(X_te, y_te), 2))`,
        output: `1 0.66 0.61
3 0.99 0.98
None 1.0 0.96`,
      },
      mistakes: [
        "Reporting training accuracy as if it were real-world accuracy.",
        "Tuning on the test set until the score looks good.",
        "Calling a regression problem 'classification' because the target has few values.",
      ],
      tryIt: "Plot train and test accuracy for max_depth from 1 to 10 and mark where overfitting starts.",
      lab: "teach-a-machine",
      refs: [
        { book: "muller-intro-ml", where: "Ch. 2 Classification and Regression; Generalization, Overfitting, and Underfitting" },
        { book: "klein-python-ml", where: "Machine Learning Terminology" },
      ],
      quiz: [
        { q: "Predicting a house price in dollars is…", options: ["regression", "classification", "clustering", "dimensionality reduction"], why: "The target is a continuous number." },
        { q: "Train accuracy 1.00, test accuracy 0.71. This is…", options: ["overfitting", "underfitting", "a perfect model", "always data leakage"], why: "The model memorised the training data." },
        { q: "Train accuracy 0.62 and test accuracy 0.60 on an easy task suggests…", options: ["underfitting: the model is too simple", "overfitting", "leakage", "a perfect fit"], why: "It does badly even on data it has seen." },
        { q: "Why keep a test set aside?", options: ["To estimate performance on new, unseen data", "To train faster", "To have more training data", "Because scikit-learn requires it"], why: "Only unseen data gives an honest estimate." },
      ],
    },
    {
      slug: "k-nearest-neighbours",
      title: "k-nearest neighbours",
      minutes: 15,
      summary: "Classify or predict by looking at the k most similar training examples, and why k and scaling matter.",
      why: "kNN is the simplest model that really works, and the idea of 'similar items are near each other' powers recommendation and vector search.",
      ideas: [
        { h: "No training, just remembering", p: "kNN stores the training set. To predict, it finds the k closest points and takes a vote (classification) or an average (regression)." },
        { h: "Choosing k", p: "Small k: jagged boundaries that follow noise. Large k: smooth boundaries that can miss detail." },
        { h: "Distances need scaling", p: "If one feature ranges to 10,000 and another to 1, the big one decides every distance." },
        { h: "Slow at prediction time", p: "Every prediction compares against all stored points, so huge datasets need indexes." },
      ],
      code: {
        title: "Cats and dogs on a grid",
        src: `import numpy as np
from sklearn.neighbors import KNeighborsClassifier

X = np.array([[1, 1], [1, 2], [2, 1], [6, 6], [7, 6], [6, 7]])
y = np.array(["cat", "cat", "cat", "dog", "dog", "dog"])
knn = KNeighborsClassifier(n_neighbors=3).fit(X, y)
print(knn.predict([[2, 2], [5, 5]]))`,
        output: "['cat' 'dog']",
      },
      mistakes: [
        "Forgetting to scale features.",
        "Using an even k for two classes (ties).",
        "Using kNN on very high-dimensional raw data, where all points look equally far apart.",
      ],
      tryIt: "Compare k = 1, 5 and 25 on the iris dataset with 5-fold cross-validation.",
      lab: "word-map",
      refs: [
        { book: "muller-intro-ml", where: "Ch. 2 k-Nearest Neighbors" },
        { book: "klein-python-ml", where: "k-Nearest-Neighbor Classifier" },
      ],
      quiz: [
        { q: "Compared with k = 15, a k = 1 classifier's decision boundary is…", options: ["more jagged and complex", "smoother", "identical", "a straight line"], why: "Each single training point gets its own region." },
        { q: "Point P's 5 nearest neighbours are labelled A, A, B, A, B. With k = 5, P is labelled…", options: ["A", "B", "a tie", "unknown"], why: "Three votes for A, two for B." },
        { q: "Why scale features before kNN?", options: ["Otherwise the feature with the largest range dominates distances", "kNN can't read decimals", "To make training faster", "It isn't needed"], why: "Distance treats every unit equally." },
        { q: "kNN regression with k = 3: the neighbours' values are 10, 14 and 18. What is the prediction?", answer: 14, why: "The average: (10 + 14 + 18) ÷ 3 = 14." },
      ],
    },
    {
      slug: "linear-models",
      title: "Linear and logistic regression, with regularisation",
      minutes: 25,
      summary: "Fit lines and planes, keep weights small with Ridge and Lasso, and turn scores into probabilities with logistic regression.",
      why: "Linear models are fast, explainable baselines, and every neural network layer is a linear model plus a twist.",
      ideas: [
        { h: "Linear regression", p: "Predict y = w·x + b, choosing w and b to minimise squared error." },
        { h: "Regularisation", p: "Ridge (L2) shrinks all weights; Lasso (L1) can push some exactly to zero, selecting features. More alpha = stronger shrinkage." },
        { h: "Logistic regression is for classification", p: "Pass the linear score through the sigmoid 1 ÷ (1 + e⁻ᶻ) to get a probability between 0 and 1." },
        { h: "C is the inverse of strength", p: "In LogisticRegression and SVC, a smaller C means stronger regularisation." },
      ],
      code: {
        title: "Only two features matter",
        src: `import numpy as np
from sklearn.linear_model import LinearRegression, Ridge, Lasso

rng = np.random.default_rng(1)
X = rng.normal(size=(200, 5))
y = 3 * X[:, 0] - 2 * X[:, 1] + rng.normal(scale=0.5, size=200)

for model in (LinearRegression(), Ridge(alpha=10), Lasso(alpha=0.2)):
    print(type(model).__name__, model.fit(X, y).coef_.round(1) + 0.0)   # + 0.0 tidies -0.0`,
        output: `LinearRegression [ 3.  -2.   0.   0.1  0.1]
Ridge [ 2.9 -1.8  0.   0.1  0.1]
Lasso [ 2.8 -1.7  0.   0.   0. ]`,
      },
      mistakes: [
        "Using linear regression for a yes/no target.",
        "Comparing coefficient sizes without scaling features first.",
        "Forgetting that C and alpha point in opposite directions.",
      ],
      tryIt: "Increase Lasso's alpha step by step and record when each coefficient hits zero.",
      lab: "loss-valley",
      refs: [
        { book: "muller-intro-ml", where: "Ch. 2 Linear Models" },
        { book: "klein-python-ml", where: "From Dividing Lines to Neural Networks" },
      ],
      quiz: [
        { q: "A linear model predicts y = 2x + 5. What is y when x = 4?", answer: 13, why: "2 × 4 + 5 = 13." },
        { q: "Lasso (L1) differs from Ridge (L2) because it…", options: ["can shrink some coefficients exactly to zero", "never shrinks coefficients", "only works for classification", "needs no data scaling ever"], why: "The L1 penalty creates sparse solutions." },
        { q: "Logistic regression outputs…", options: ["a probability between 0 and 1 for each class", "any real number", "a cluster number", "a sorted list"], why: "The sigmoid squashes the score into (0, 1)." },
        { q: "In scikit-learn's Ridge, increasing alpha…", options: ["regularises more: smaller coefficients", "regularises less", "adds features", "changes the loss to absolute error"], why: "alpha multiplies the penalty." },
        { q: "What is sigmoid(0)?", answer: 0.5, why: "1 ÷ (1 + e⁰) = 1 ÷ 2." },
      ],
    },
    {
      slug: "naive-bayes",
      title: "Naive Bayes and probability",
      minutes: 15,
      summary: "Bayes' theorem, the 'naive' independence assumption, and why Naive Bayes is a great fast baseline for text.",
      why: "Spam filters ran on Naive Bayes for years. It trains in a blink and teaches you to think in probabilities.",
      ideas: [
        { h: "Bayes' theorem", p: "P(class | evidence) is proportional to P(evidence | class) × P(class). Priors matter: rare classes stay rare unless the evidence is strong." },
        { h: "The naive assumption", p: "Treat each feature as independent given the class, so probabilities simply multiply. Wrong in detail, useful in practice." },
        { h: "Three flavours", p: "GaussianNB for continuous features, MultinomialNB for counts (words), BernoulliNB for yes/no features." },
      ],
      code: {
        title: "A tiny spam filter",
        src: `from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB

texts = ["win a free prize now", "free money win", "meeting at noon",
         "lunch at noon tomorrow", "claim your free prize", "project meeting notes"]
labels = ["spam", "spam", "ham", "ham", "spam", "ham"]
vec = CountVectorizer()
nb = MultinomialNB().fit(vec.fit_transform(texts), labels)
print(nb.predict(vec.transform(["free prize meeting", "notes for lunch"])))`,
        output: "['spam' 'ham']",
      },
      mistakes: [
        "Ignoring the prior: a 99%-accurate test for a 1-in-1000 event gives mostly false alarms.",
        "Using GaussianNB on word counts.",
        "Trusting Naive Bayes probabilities as well calibrated (the ranking is usually better than the numbers).",
      ],
      tryIt: "Add 10 more messages of your own and see which words the model finds most 'spammy'.",
      refs: [
        { book: "muller-intro-ml", where: "Ch. 2 Naive Bayes Classifiers" },
        { book: "klein-python-ml", where: "Naive Bayes Classifier with Scikit" },
      ],
      quiz: [
        { q: "1% of emails are spam. A word appears in 90% of spam and 10% of normal mail. What is P(spam | word), as a percent (1 decimal)?", answer: 8.3, tolerance: 0.15, unit: "%", why: "0.9 × 0.01 = 0.009; 0.1 × 0.99 = 0.099; 0.009 ÷ (0.009 + 0.099) ≈ 0.083, about 8.3%.", hint: "Compare 'spam and word' with all the ways to see the word." },
        { q: "Why is Naive Bayes called naive?", options: ["It assumes features are independent given the class", "It ignores the data", "It always predicts the majority class", "It was invented first"], why: "Words in real emails are not independent, but the shortcut works well." },
        { q: "Which Naive Bayes variant fits word counts?", options: ["MultinomialNB", "GaussianNB", "LinearRegression", "KMeans"], why: "Counts follow a multinomial model." },
        { q: "P(A) = 0.3 and P(B | A) = 0.5. What is P(A and B)?", answer: 0.15, why: "0.3 × 0.5 = 0.15." },
      ],
    },
    {
      slug: "trees-and-ensembles",
      title: "Decision trees, random forests and gradient boosting",
      minutes: 25,
      summary: "How trees split data, why single trees overfit, and how forests and boosting combine many trees into strong models.",
      why: "Tree ensembles win most competitions on tabular data and are the workhorse of industry ML.",
      ideas: [
        { h: "A tree asks questions", p: "Each split picks the feature and threshold that make the children purest (lowest Gini impurity or entropy). Regression trees predict the average of each leaf." },
        { h: "Single trees overfit", p: "Grown fully, a tree memorises the training data. Limit max_depth or min_samples_leaf." },
        { h: "Random forests", p: "Many trees on bootstrap samples with random feature subsets; averaging them cancels out their individual mistakes." },
        { h: "Gradient boosting", p: "Trees built one after another, each correcting the errors of the ones before. Often the most accurate, but needs tuning." },
      ],
      code: {
        title: "One tree vs many",
        src: `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, HistGradientBoostingClassifier

X, y = load_breast_cancer(return_X_y=True)
for model in (DecisionTreeClassifier(random_state=0),
              RandomForestClassifier(n_estimators=200, random_state=0),
              HistGradientBoostingClassifier(random_state=0)):
    print(type(model).__name__, round(cross_val_score(model, X, y, cv=5).mean(), 3))`,
        output: `DecisionTreeClassifier 0.917
RandomForestClassifier 0.96
HistGradientBoostingClassifier 0.965`,
      },
      mistakes: [
        "Reading feature importances as causes.",
        "Growing single trees without any depth limit.",
        "Using a huge learning rate in boosting and then too few trees.",
      ],
      tryIt: "Plot a random forest's feature importances for the breast-cancer data and name the top three.",
      refs: [
        { book: "muller-intro-ml", where: "Ch. 2 Decision Trees; Ensembles of Decision Trees" },
        { book: "klein-python-ml", where: "Regression Trees" },
      ],
      quiz: [
        { q: "What is the Gini impurity of a node that is 50% class A and 50% class B?", answer: 0.5, why: "1 − (0.5² + 0.5²) = 1 − 0.5 = 0.5." },
        { q: "What is the Gini impurity of a pure node (all one class)?", answer: 0, why: "1 − 1² = 0." },
        { q: "Random forests reduce overfitting mainly by…", options: ["averaging many trees built on different random samples and features", "using one very deep tree", "removing features", "scaling the data"], why: "Independent errors cancel out when averaged." },
        { q: "Gradient boosting builds its trees…", options: ["one after another, each fixing earlier errors", "all at the same time, independently", "only one tree", "from the test set"], why: "That sequential correction is the 'boosting'." },
      ],
    },
    {
      slug: "neural-networks",
      title: "Neural networks from the inside",
      minutes: 25,
      summary: "Layers as matrix multiplications, activation functions, softmax outputs, backpropagation and training with epochs.",
      why: "This is the bridge from classic machine learning to deep learning and the language models behind ChatGPT.",
      ideas: [
        { h: "Layers are matrices", p: "Each layer computes W @ x + b, then an activation such as ReLU (max(0, z)). Stacking layers lets the network learn curved boundaries." },
        { h: "Softmax for classes", p: "The output layer turns scores into probabilities that add up to 1." },
        { h: "Backpropagation", p: "The chain rule gives the gradient of the loss for every weight; gradient descent nudges each weight downhill." },
        { h: "Epochs, batches and learning rate", p: "One epoch is one pass over the data. Too high a learning rate diverges; too low crawls." },
      ],
      code: {
        title: "A forward pass in NumPy",
        src: `import numpy as np

def softmax(z):
    e = np.exp(z - z.max())
    return e / e.sum()

x = np.array([0.5, -1.0, 2.0])                 # 3 inputs
W1 = np.array([[0.2, -0.4, 0.1],
               [0.7,  0.3, -0.5]])             # 2 hidden neurons
W2 = np.array([[1.0, -1.0],
               [-0.5, 2.0],
               [0.3,  0.3]])                   # 3 output classes
h = np.maximum(0, W1 @ x)                      # ReLU hidden layer
print(h, softmax(W2 @ h).round(3))`,
        output: "[0.7 0. ] [0.51  0.178 0.312]",
      },
      mistakes: [
        "Forgetting to scale inputs before training a network.",
        "Judging training by the last epoch's training loss instead of validation loss.",
        "Using a sigmoid output with a softmax loss (or vice versa).",
      ],
      tryIt: "Train sklearn's MLPClassifier on the digits dataset with hidden_layer_sizes=(64,) and report test accuracy.",
      lab: "build-a-neuron",
      refs: [
        { book: "klein-python-ml", where: "Neural Networks: Structure, Weights and Matrices; Backpropagation; Softmax" },
        { book: "muller-intro-ml", where: "Ch. 2 Neural Networks (Deep Learning)" },
      ],
      quiz: [
        { q: "What is ReLU(−3)?", answer: 0, why: "ReLU(z) = max(0, z)." },
        { q: "Softmax outputs always…", options: ["add up to 1", "are whole numbers", "are negative", "equal the inputs"], why: "They form a probability distribution over the classes." },
        { q: "A layer maps 4 inputs to 3 neurons. How many weights does it have (not counting biases)?", answer: 12, why: "4 × 3 = 12." },
        { q: "Backpropagation computes…", options: ["the gradient of the loss with respect to every weight", "the best architecture", "the test accuracy", "the training data"], why: "Those gradients feed gradient descent." },
        { q: "One epoch means…", options: ["one full pass over the training set", "one weight update", "one layer", "one test"], why: "With batches, an epoch contains many updates." },
      ],
    },
    {
      slug: "clustering",
      title: "Clustering: k-means, DBSCAN and evaluation",
      minutes: 20,
      summary: "Find groups without labels with k-means and DBSCAN, choose k with silhouette scores, and spot noise.",
      why: "Customer segments, topic discovery and anomaly detection all start with clustering.",
      ideas: [
        { h: "k-means", p: "Repeat: assign each point to its nearest centre, then move each centre to the mean of its points. You choose k." },
        { h: "Choosing k", p: "The silhouette score (−1 to 1) measures how well points sit in their own cluster versus the next one. Higher is better." },
        { h: "DBSCAN", p: "Grows clusters from dense regions and labels isolated points as noise (−1). Finds odd shapes; no k needed, but eps matters." },
        { h: "Scale first", p: "Like kNN, clustering is distance-based." },
      ],
      code: {
        title: "Which k fits best?",
        src: `from sklearn.datasets import make_blobs
from sklearn.cluster import KMeans, DBSCAN
from sklearn.metrics import silhouette_score

X, _ = make_blobs(n_samples=300, centers=4, cluster_std=0.8, random_state=7)
for k in (2, 3, 4, 5):
    labels = KMeans(n_clusters=k, n_init=10, random_state=0).fit_predict(X)
    print(k, round(silhouette_score(X, labels), 3))

db = DBSCAN(eps=0.6, min_samples=5).fit(X)
print(sorted(int(c) for c in set(db.labels_)))      # -1 marks noise`,
        output: `2 0.605
3 0.786
4 0.846
5 0.735
[-1, 0, 1, 2, 3]`,
      },
      mistakes: [
        "Treating cluster numbers as meaningful labels (cluster 2 isn't 'better' than cluster 1).",
        "Using k-means on long, curved clusters.",
        "Forgetting that k-means needs several random starts (n_init).",
      ],
      tryIt: "Cluster the iris measurements into 3 groups and compare them with the true species.",
      refs: [
        { book: "muller-intro-ml", where: "Ch. 3 Clustering: k-Means, Agglomerative Clustering, DBSCAN" },
      ],
      quiz: [
        { q: "k-means alternates between which two steps?", options: ["Assign points to the nearest centre, then move centres to the mean", "Sort, then split", "Add labels, then remove them", "Scale, then encode"], why: "Assignment and update repeat until nothing changes." },
        { q: "DBSCAN labels points that don't belong to any dense region as…", options: ["noise (−1)", "cluster 0", "the largest cluster", "missing"], why: "Outliers are left unassigned." },
        { q: "A silhouette score close to 1 means…", options: ["points sit well inside their own cluster", "clusters overlap", "k is too large", "the data is random"], why: "Close to its own cluster, far from the next." },
        { q: "Centres sit at 2 and 10 on a number line. Which centre does the point 7 join?", options: ["The centre at 10", "The centre at 2", "Both", "Neither"], why: "|7 − 10| = 3 is less than |7 − 2| = 5." },
      ],
    },
    {
      slug: "cross-validation-grid-search",
      title: "Cross-validation and grid search",
      minutes: 20,
      summary: "Estimate performance reliably with k-fold cross-validation and tune hyperparameters without touching the test set.",
      why: "One lucky split can make a weak model look great. Cross-validation and proper tuning keep you honest.",
      ideas: [
        { h: "k-fold cross-validation", p: "Split the training data into k folds; train on k − 1 and validate on the remaining one, k times; average the scores." },
        { h: "Stratification", p: "Stratified folds keep class proportions the same in every fold, which matters for imbalanced data." },
        { h: "Grid search", p: "Try every combination of hyperparameters with cross-validation, keep the best, then score once on the test set." },
        { h: "Three-way thinking", p: "Training data fits the model, validation folds choose settings, the test set gives the final honest number." },
      ],
      code: {
        title: "Tune an SVM properly",
        src: `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

X, y = load_breast_cancer(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
pipe = make_pipeline(StandardScaler(), SVC())
grid = GridSearchCV(pipe, {"svc__C": [0.1, 1, 10], "svc__gamma": ["scale", 0.01]}, cv=5)
grid.fit(X_tr, y_tr)
print(grid.best_params_, round(grid.best_score_, 3), round(grid.score(X_te, y_te), 3))`,
        output: "{'svc__C': 1, 'svc__gamma': 'scale'} 0.986 0.958",
      },
      mistakes: [
        "Choosing settings by test-set score.",
        "Using plain k-fold on time series (use TimeSeriesSplit).",
        "Huge grids: use RandomizedSearchCV when there are many parameters.",
      ],
      tryIt: "Replace the grid with RandomizedSearchCV over a log-uniform range of C and compare time and score.",
      refs: [
        { book: "muller-intro-ml", where: "Ch. 5 Cross-Validation; Grid Search" },
      ],
      quiz: [
        { q: "5-fold cross-validation trains how many models?", answer: 5, why: "One per held-out fold." },
        { q: "A grid of C ∈ {0.1, 1, 10, 100} and gamma ∈ {0.01, 0.1, 1} with 5-fold CV fits how many models (ignoring the final refit)?", answer: 60, why: "4 × 3 combinations × 5 folds = 60." },
        { q: "Why not choose hyperparameters with the test set?", options: ["Its score would no longer be an honest estimate", "It is too small", "scikit-learn forbids it", "It makes training slower"], why: "You would be fitting to the test set." },
        { q: "Stratified k-fold keeps…", options: ["the class proportions the same in every fold", "the folds sorted by time", "the largest class out", "one sample per fold"], why: "Each fold represents the whole dataset fairly." },
      ],
    },
    {
      slug: "evaluation-metrics",
      title: "Evaluation metrics: confusion matrix, precision, recall",
      minutes: 20,
      summary: "Read a confusion matrix, compute precision, recall and F1, avoid the accuracy paradox, and pick the metric that matches the cost of mistakes.",
      why: "A fraud model that is '99% accurate' can catch zero fraud. Choosing the metric is a product decision.",
      ideas: [
        { h: "Confusion matrix", p: "True positives, false positives, false negatives and true negatives: every way a yes/no prediction can land." },
        { h: "Precision and recall", p: "Precision = TP ÷ (TP + FP): when it says yes, how often is it right? Recall = TP ÷ (TP + FN): how many real yeses did it find?" },
        { h: "F1 and thresholds", p: "F1 is the harmonic mean of the two. Moving the decision threshold trades one for the other; ROC and precision-recall curves show the whole trade-off." },
        { h: "The accuracy paradox", p: "With 99% negatives, always saying 'no' scores 99% accuracy and is useless." },
      ],
      code: {
        title: "From predictions to metrics",
        src: `from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score

y_true = [1, 1, 1, 1, 0, 0, 0, 0, 0, 0]
y_pred = [1, 1, 1, 0, 1, 0, 0, 0, 0, 0]
print(confusion_matrix(y_true, y_pred))
print(precision_score(y_true, y_pred), recall_score(y_true, y_pred), round(f1_score(y_true, y_pred), 3))`,
        output: `[[5 1]
 [1 3]]
0.75 0.75 0.75`,
      },
      mistakes: [
        "Reporting accuracy on imbalanced data.",
        "Mixing up which axis of the confusion matrix is 'actual'.",
        "Optimising F1 when one kind of error is far more costly than the other.",
      ],
      tryIt: "For a cancer-screening model, choose a threshold that gives at least 95% recall and report the precision you pay for it.",
      refs: [
        { book: "muller-intro-ml", where: "Ch. 5 Evaluation Metrics and Scoring" },
        { book: "klein-python-ml", where: "Confusion Matrix; Evaluation Metrics" },
      ],
      quiz: [
        { q: "TP = 40, FP = 10, FN = 20, TN = 130. What is the precision?", answer: 0.8, why: "40 ÷ (40 + 10) = 0.8." },
        { q: "Same numbers. What is the recall (2 decimals)?", answer: 0.67, tolerance: 0.005, why: "40 ÷ (40 + 20) ≈ 0.667." },
        { q: "Same numbers. What is the accuracy?", answer: 0.85, why: "(40 + 130) ÷ 200 = 0.85." },
        { q: "99% of transactions are genuine. A model that always says 'genuine' has what accuracy, in percent?", answer: 99, unit: "%", why: "It is right on every genuine transaction and catches no fraud: the accuracy paradox." },
        { q: "For cancer screening, which metric matters most so sick patients aren't missed?", options: ["Recall", "Precision", "Accuracy", "R²"], why: "Recall counts how many real positives were found." },
      ],
    },
    {
      slug: "pipelines",
      title: "Pipelines and ColumnTransformer",
      minutes: 20,
      summary: "Chain preprocessing and model into one object, treat numeric and categorical columns differently, and tune it all at once.",
      why: "Pipelines prevent leakage, make experiments reproducible and turn a notebook into something you can deploy.",
      ideas: [
        { h: "One object, many steps", p: "A Pipeline runs transforms in order and ends with a model; fit and predict work on the whole chain." },
        { h: "Different columns, different treatment", p: "ColumnTransformer imputes and scales numbers while one-hot encoding categories, side by side." },
        { h: "Tune everything", p: "Grid search can set any step's parameter with the step__parameter naming, e.g. svc__C." },
        { h: "Save and ship", p: "joblib.dump(pipeline) saves preprocessing and model together, so production sees exactly the same steps." },
      ],
      code: {
        title: "Mixed columns, one pipeline",
        src: `import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

df = pd.DataFrame({"age": [22, 35, None, 51, 46, 29],
                   "plan": ["free", "pro", "pro", "free", "team", "free"],
                   "churned": [1, 0, 0, 1, 0, 1]})
prep = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), ["age"]),
    ("cat", OneHotEncoder(handle_unknown="ignore"), ["plan"]),
])
model = Pipeline([("prep", prep), ("clf", LogisticRegression())])
model.fit(df[["age", "plan"]], df["churned"])
print(model.predict(pd.DataFrame({"age": [30], "plan": ["enterprise"]})))   # unseen plan: no crash`,
        output: "[0]",
      },
      mistakes: [
        "Preprocessing outside the pipeline and then cross-validating the model alone.",
        "Forgetting handle_unknown=\"ignore\" and crashing on a new category in production.",
        "Saving only the model, not the preprocessing.",
      ],
      tryIt: "Wrap this pipeline in GridSearchCV and tune clf__C and the imputer strategy together.",
      refs: [
        { book: "muller-intro-ml", where: "Ch. 6 Algorithm Chains and Pipelines" },
        { book: "brownlee-data-prep", where: "Part VI: Transform Numerical and Categorical Data; Save and Load Data Transforms" },
      ],
      quiz: [
        { q: "Why put the scaler inside the pipeline when cross-validating?", options: ["It is re-fitted on each training fold, so nothing leaks", "It makes scaling optional", "Pipelines are faster", "Scalers can't run alone"], why: "Each fold's validation data stays unseen." },
        { q: "In a grid search over a pipeline, how do you name parameter C of the step called svc?", options: ["svc__C", "svc.C", "C_svc", "svc-C"], why: "Step name, double underscore, parameter name." },
        { q: "ColumnTransformer lets you…", options: ["apply different preprocessing to different columns", "train two models at once", "rename columns", "drop the target"], why: "Numbers and categories need different steps." },
        { q: "Put a typical numeric preprocessing chain in order.", order: ["Impute missing values", "Scale the features", "Train the classifier"], why: "Scalers can't handle NaN, and the model comes last." },
      ],
    },
  ],
};
