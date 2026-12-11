import type { Module } from "./types";

export const m4: Module = {
  slug: "data-preparation",
  n: 4,
  title: "Data Preparation for Machine Learning",
  short: "Clean, impute, scale, encode and select: without leaking the test set.",
  description:
    "Most of a machine-learning project is preparing data. Learn to avoid data leakage, remove outliers, impute missing values, scale and encode features, select the useful ones and reduce dimensions, with scikit-learn.",
  seoTitle: "Data preparation for machine learning: cleaning, imputation, scaling, encoding (free lessons)",
  ages: "15+ and adults",
  weeks: 3,
  accent: "pink",
  books: ["brownlee-data-prep", "muller-intro-ml"],
  outcomes: [
    "Prepare data without leaking test information",
    "Detect outliers and impute missing values sensibly",
    "Choose the right scaler and encoder for each feature",
    "Select features and reduce dimensions with PCA",
  ],
  project: { title: "Clean a messy dataset", brief: "Take a real public dataset with missing values and mixed types, build a leak-free preparation pipeline, and show how each step changes a baseline model's cross-validated score." },
  lessons: [
    {
      slug: "data-leakage",
      title: "The data preparation process and data leakage",
      minutes: 20,
      summary: "Where data preparation fits in a project, why you split first, and how fitting transforms on all the data leaks the test set.",
      why: "Leakage is the most common reason a model that looked great in the notebook fails in the real world.",
      ideas: [
        { h: "Split first", p: "Separate a test set before you look closely at the data or compute any statistics from it." },
        { h: "Fit on train, apply to both", p: "Scalers, imputers and encoders learn numbers (means, categories). Learn them from the training set only, then transform train and test with them." },
        { h: "Leakage hides in time and IDs too", p: "Features computed from the future, or IDs that correlate with the label, also leak." },
        { h: "Pipelines make it automatic", p: "Wrapping preparation and model in one pipeline guarantees the right fit/transform order, even inside cross-validation." },
      ],
      code: {
        title: "Leak-free scaling",
        src: `from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

X, y = make_classification(n_samples=600, n_features=8, random_state=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=1)

scaler = StandardScaler().fit(X_train)        # learn mean/std from TRAIN only
model = LogisticRegression().fit(scaler.transform(X_train), y_train)
print(round(model.score(scaler.transform(X_test), y_test), 3))`,
        output: "0.9",
      },
      mistakes: [
        "Scaling or imputing the whole dataset before the split.",
        "Choosing features by looking at correlations on all data, including the test set.",
        "Using a random split for time-series data instead of splitting by time.",
      ],
      tryIt: "Repeat the example but fit the scaler on all of X first. The score barely changes here; explain why leakage still matters on real, smaller datasets.",
      refs: [
        { book: "brownlee-data-prep", where: "Part II: Data Preparation Without Data Leakage" },
        { book: "muller-intro-ml", where: "Ch. 6 Algorithm Chains and Pipelines" },
      ],
      quiz: [
        { q: "Data leakage means…", options: ["information from the test set or the future sneaks into training", "the dataset file is corrupted", "the model uses too much memory", "rows are deleted by accident"], why: "Leaked information makes evaluation look better than reality." },
        { q: "You scale features using the mean of the whole dataset, then split. What is wrong?", options: ["The test set influenced the training data", "Nothing, scaling is harmless", "The model will not converge", "Scaling must come after training"], why: "Test statistics leaked into the scaler." },
        { q: "test_size=0.2 on 1,000 rows gives how many test rows?", answer: 200, why: "20% of 1,000." },
        { q: "Put these steps in the right order.", order: ["Split into train and test", "Fit the scaler on the training set", "Transform train and test with that scaler", "Train the model", "Evaluate on the test set"], why: "Statistics are learned from the training data only, and the test set is used once, at the end." },
      ],
    },
    {
      slug: "cleaning-and-outliers",
      title: "Data cleaning and outliers",
      minutes: 20,
      summary: "Remove duplicates and useless columns, then find outliers with z-scores and the IQR rule.",
      why: "Garbage in, garbage out: a few bad rows or a typo like 950 instead of 95 can swing a model badly.",
      ideas: [
        { h: "Cheap wins first", p: "Drop exact duplicate rows, columns with a single value, and columns that are IDs rather than information." },
        { h: "z-score rule", p: "z = (x − mean) ÷ std. Values with |z| above about 3 are unusual for roughly normal data." },
        { h: "IQR rule", p: "IQR = Q3 − Q1. Values below Q1 − 1.5·IQR or above Q3 + 1.5·IQR are flagged. It works for skewed data too." },
        { h: "Outlier or insight?", p: "Some outliers are errors; others (fraud, rare diseases) are exactly what you want to find. Investigate before deleting." },
      ],
      code: {
        title: "The IQR rule in NumPy",
        src: `import numpy as np

values = np.array([12, 14, 13, 15, 14, 13, 95, 12, 16, 14])
q1, q3 = np.percentile(values, [25, 75])
iqr = q3 - q1
low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr
print(q1, q3, iqr)
print(values[(values < low) | (values > high)])`,
        output: `13.0 14.75 1.75
[95]`,
      },
      mistakes: [
        "Removing outliers from the test set (you can't do that to future data).",
        "Using mean-based z-scores on heavily skewed data.",
        "Deleting rare but real cases that matter for the task.",
      ],
      tryIt: "Generate 1,000 normal values, add five extreme ones, and compare how many each rule (z-score vs IQR) flags.",
      refs: [
        { book: "brownlee-data-prep", where: "Part III: Basic Data Cleaning; Outlier Identification and Removal" },
      ],
      quiz: [
        { q: "Q1 = 20 and Q3 = 30. Using the 1.5 × IQR rule, values above what number are outliers?", answer: 45, why: "IQR = 10; 30 + 1.5 × 10 = 45." },
        { q: "A column has the same value in every row. Best action?", options: ["Drop it: it carries no information", "Scale it", "One-hot encode it", "Use it as the target"], why: "A constant cannot help tell rows apart." },
        { q: "A z-score of 3.4 means the value is…", options: ["3.4 standard deviations from the mean", "3.4 times the mean", "in the 3.4th percentile", "3.4% of the total"], why: "z measures distance from the mean in standard deviations." },
        { q: "Duplicate rows in a dataset mainly…", options: ["over-weight some examples and can leak into the test set", "speed up training", "improve accuracy", "have no effect"], why: "The same row can end up in both train and test." },
      ],
    },
    {
      slug: "missing-values",
      title: "Missing values and imputation",
      minutes: 20,
      summary: "Mark hidden missing values, then fill them with simple statistics, nearest neighbours or iterative models.",
      why: "Most scikit-learn models refuse NaN, and how you fill gaps can quietly change your results.",
      ideas: [
        { h: "Mark what is really missing", p: "A blood pressure of 0 or an age of −1 usually means 'not recorded'. Convert those to NaN first." },
        { h: "Simple imputation", p: "Mean or median for numbers, most frequent for categories (SimpleImputer). Fast and a strong baseline." },
        { h: "Smarter imputation", p: "KNNImputer copies values from similar rows; IterativeImputer predicts each column from the others." },
        { h: "Missingness can be a signal", p: "add_indicator=True adds a column saying 'this was missing', which sometimes predicts the target." },
      ],
      code: {
        title: "Median and nearest-neighbour filling",
        src: `import numpy as np
from sklearn.impute import SimpleImputer, KNNImputer

X = np.array([[1.0, 20.0],
              [2.0, np.nan],
              [np.nan, 40.0],
              [4.0, 35.0]])
print(SimpleImputer(strategy="median").fit_transform(X))
print(KNNImputer(n_neighbors=1).fit_transform(X)[1])`,
        output: `[[ 1. 20.]
 [ 2. 35.]
 [ 2. 40.]
 [ 4. 35.]]
[ 2. 20.]`,
      },
      mistakes: [
        "Imputing before splitting (leakage).",
        "Filling a categorical column with the mean of its codes.",
        "Dropping rows with any missing value when most rows have one gap.",
      ],
      tryIt: "Wrap SimpleImputer and a model in a pipeline and compare mean, median and most_frequent with cross-validation.",
      refs: [
        { book: "brownlee-data-prep", where: "Part III: Mark and Remove Missing Data; Statistical, KNN and Iterative Imputation" },
      ],
      quiz: [
        { q: "Which SimpleImputer strategy suits a categorical column like colour?", options: ["most_frequent", "mean", "median", "Always 0"], why: "Categories have no mean; use the most common one." },
        { q: "The column [3, NaN, 9, 6] is imputed with the mean. The NaN becomes?", answer: 6, why: "(3 + 9 + 6) ÷ 3 = 6." },
        { q: "Why might you add a 'was missing' indicator column?", options: ["Missingness itself can be informative", "It removes the NaN", "It is required by scikit-learn", "It scales the data"], why: "For example, a skipped income question may correlate with the outcome." },
        { q: "A blood-pressure column contains many 0s. What should you suspect?", options: ["0 means 'not measured' and should be marked missing", "The patients are healthy", "The column is perfect", "It should be one-hot encoded"], why: "A living patient cannot have a blood pressure of 0." },
      ],
    },
    {
      slug: "feature-scaling",
      title: "Scaling: normalisation, standardisation and robust scaling",
      minutes: 20,
      summary: "Put features on comparable scales with MinMaxScaler, StandardScaler and RobustScaler, and know which models need it.",
      why: "Distance-based and gradient-based models (kNN, SVM, neural networks) can be badly misled when one feature is in thousands and another in fractions.",
      ideas: [
        { h: "Min-max normalisation", p: "(x − min) ÷ (max − min) maps values to 0–1. Sensitive to outliers." },
        { h: "Standardisation", p: "(x − mean) ÷ std gives mean 0 and standard deviation 1. The default choice for many models." },
        { h: "Robust scaling", p: "(x − median) ÷ IQR ignores extreme values, so one outlier doesn't squash everything else." },
        { h: "Who needs it?", p: "kNN, SVM, PCA, regularised linear models and neural nets: yes. Decision trees and tree ensembles: no." },
      ],
      code: {
        title: "Three scalers, one outlier",
        src: `import numpy as np
from sklearn.preprocessing import MinMaxScaler, StandardScaler, RobustScaler

x = np.array([[10.0], [20.0], [30.0], [40.0], [500.0]])   # one big outlier
for scaler in (MinMaxScaler(), StandardScaler(), RobustScaler()):
    print(type(scaler).__name__, scaler.fit_transform(x).ravel().round(2))`,
        output: `MinMaxScaler [0.   0.02 0.04 0.06 1.  ]
StandardScaler [-0.58 -0.53 -0.47 -0.42  2.  ]
RobustScaler [-1.  -0.5  0.   0.5 23.5]`,
      },
      mistakes: [
        "Scaling the target accidentally along with the features.",
        "Fitting the scaler on test data.",
        "Scaling one-hot columns or IDs that should stay as they are.",
      ],
      tryIt: "Train a kNN classifier with and without StandardScaler on the wine dataset and compare accuracy.",
      lab: "loss-valley",
      refs: [
        { book: "brownlee-data-prep", where: "Part V: Scale Numerical Data; Scale Data With Outliers" },
        { book: "muller-intro-ml", where: "Ch. 3 Preprocessing and Scaling" },
      ],
      quiz: [
        { q: "Min-max scale the value 35 when min = 10 and max = 60.", answer: 0.5, why: "(35 − 10) ÷ (60 − 10) = 25 ÷ 50 = 0.5." },
        { q: "Standardise the value 70 when mean = 50 and standard deviation = 10.", answer: 2, why: "(70 − 50) ÷ 10 = 2." },
        { q: "Which model usually does NOT need feature scaling?", options: ["Decision tree", "k-nearest neighbours", "Support vector machine", "Neural network"], why: "Trees split on one feature at a time, so scale doesn't matter." },
        { q: "Which scaler is least affected by outliers?", options: ["RobustScaler", "MinMaxScaler", "StandardScaler", "They are all equally affected"], why: "It uses the median and IQR, which ignore extremes." },
      ],
    },
    {
      slug: "encoding-categories",
      title: "Encoding categorical data",
      minutes: 15,
      summary: "Turn text categories into numbers with ordinal and one-hot encoding, and handle categories you've never seen.",
      why: "Models only understand numbers. The wrong encoding invents a fake order or explodes the number of columns.",
      ideas: [
        { h: "Ordinal encoding for ordered categories", p: "small < medium < large becomes 0, 1, 2, keeping the order." },
        { h: "One-hot encoding for unordered ones", p: "Each category gets its own 0/1 column, so Paris is not 'bigger' than Delhi." },
        { h: "Unseen categories", p: "handle_unknown=\"ignore\" turns a new category into all zeros instead of crashing in production." },
        { h: "Watch the width", p: "A column with thousands of categories needs other tricks (hashing, counts): see the feature engineering module." },
      ],
      code: {
        title: "One-hot and ordinal",
        src: `from sklearn.preprocessing import OneHotEncoder, OrdinalEncoder

colours = [["red"], ["green"], ["blue"], ["green"]]
onehot = OneHotEncoder(handle_unknown="ignore").fit(colours)
print(onehot.get_feature_names_out())
print(onehot.transform([["green"], ["purple"]]).toarray())

sizes = [["small"], ["large"], ["medium"]]
ordinal = OrdinalEncoder(categories=[["small", "medium", "large"]])
print(ordinal.fit_transform(sizes).ravel())`,
        output: `['x0_blue' 'x0_green' 'x0_red']
[[0. 1. 0.]
 [0. 0. 0.]]
[0. 2. 1.]`,
      },
      mistakes: [
        "Label-encoding nominal features for a linear model (fake order).",
        "Fitting the encoder on the whole dataset so test-only categories leak in.",
        "One-hot encoding a high-cardinality ID column.",
      ],
      tryIt: "One-hot encode a column of 5 cities and check how many columns you get with and without drop=\"first\".",
      refs: [
        { book: "brownlee-data-prep", where: "Part V: Encode Categorical Data" },
        { book: "muller-intro-ml", where: "Ch. 4 Categorical Variables" },
      ],
      quiz: [
        { q: "One-hot encoding a column with 5 categories creates how many columns?", answer: 5, why: "One 0/1 column per category." },
        { q: "Which suits T-shirt sizes (S < M < L)?", options: ["Ordinal encoding", "Hashing", "Dropping the column", "Random numbers"], why: "Ordinal encoding keeps the natural order." },
        { q: "Why not encode city as Delhi = 1, Paris = 2, Tokyo = 3 for a linear model?", options: ["It invents a fake order and distance between cities", "Linear models can't use numbers", "It uses too many columns", "It is slower"], why: "The model would treat Tokyo as 'three times' Delhi." },
        { q: "With handle_unknown=\"ignore\", an unseen category becomes…", options: ["all zeros", "an error", "the first category", "NaN"], why: "No column is switched on." },
      ],
    },
    {
      slug: "feature-selection",
      title: "Feature selection",
      minutes: 20,
      summary: "Keep the features that matter using statistical filters, recursive feature elimination and model-based importance.",
      why: "Fewer, better features mean less overfitting, faster training and models people can understand.",
      ideas: [
        { h: "Filter methods", p: "Score each feature on its own: correlation (numeric → numeric), ANOVA F-test (numeric → categorical), chi-squared (categorical → categorical), mutual information (either)." },
        { h: "Wrapper methods", p: "RFE fits a model, drops the weakest feature, and repeats until k remain." },
        { h: "Embedded methods", p: "Lasso coefficients and tree feature importances select features as a by-product of training." },
        { h: "Select inside cross-validation", p: "Choosing features on all data, then cross-validating, leaks information and inflates scores." },
      ],
      code: {
        title: "SelectKBest and RFE",
        src: `from sklearn.datasets import make_classification
from sklearn.feature_selection import SelectKBest, f_classif, RFE
from sklearn.linear_model import LogisticRegression

X, y = make_classification(n_samples=500, n_features=10, n_informative=3,
                           n_redundant=0, shuffle=False, random_state=9)
# shuffle=False puts the 3 informative features in columns 0, 1 and 2
kbest = SelectKBest(f_classif, k=3).fit(X, y)
print(kbest.get_support(indices=True))
rfe = RFE(LogisticRegression(), n_features_to_select=3).fit(X, y)
print(rfe.get_support(indices=True))`,
        output: `[0 1 2]
[0 1 2]`,
      },
      mistakes: [
        "Selecting features before splitting the data.",
        "Using a test meant for categorical data (chi-squared) on negative numbers.",
        "Dropping features that are weak alone but strong together.",
      ],
      tryIt: "Compare cross-validated accuracy with k = 2, 3, 5 and 10 features inside a pipeline.",
      refs: [
        { book: "brownlee-data-prep", where: "Part IV: Feature Selection (categorical, numerical, RFE, feature importance)" },
        { book: "muller-intro-ml", where: "Ch. 4 Automatic Feature Selection" },
      ],
      quiz: [
        { q: "Numeric inputs, categorical target: a good filter test is…", options: ["the ANOVA F-test", "chi-squared on raw numbers", "none: you can't filter", "accuracy"], why: "ANOVA compares the feature's means across classes." },
        { q: "RFE works by…", options: ["repeatedly fitting a model and removing the weakest feature", "randomly dropping features", "keeping only the first k columns", "scaling features"], why: "Recursive feature elimination." },
        { q: "Why select features inside cross-validation rather than before it?", options: ["Selecting on all data leaks test information", "It is faster", "scikit-learn requires it", "To get more features"], why: "Otherwise the validation folds helped choose the features." },
        { q: "A dataset has 50 features and you use SelectKBest(k=8). How many features remain?", answer: 8, why: "k is the number kept." },
      ],
    },
    {
      slug: "transforms-and-pca",
      title: "Distribution transforms and dimensionality reduction",
      minutes: 20,
      summary: "Tame skewed features with log and power transforms, and compress many correlated features with PCA, LDA and SVD.",
      why: "Skewed features and hundreds of correlated columns slow models down and hide patterns.",
      ideas: [
        { h: "Log and power transforms", p: "Incomes, view counts and prices are right-skewed. A log (or Yeo-Johnson / Box-Cox) makes them more symmetric." },
        { h: "PCA", p: "Finds new axes in the directions of greatest variance. Keep the first few components to compress data while keeping most information." },
        { h: "Explained variance", p: "explained_variance_ratio_ tells you how much information each component keeps; add them up to choose how many to keep." },
        { h: "LDA and SVD", p: "LDA uses the labels to find directions that separate classes. Truncated SVD works directly on sparse matrices such as text counts." },
      ],
      code: {
        title: "Two correlated features collapse into one",
        src: `import numpy as np
from sklearn.decomposition import PCA

rng = np.random.default_rng(3)
a = rng.normal(size=300)
X = np.column_stack([a, 2 * a + rng.normal(scale=0.1, size=300), rng.normal(size=300)])
print(PCA().fit(X).explained_variance_ratio_.round(2))

incomes = np.array([20_000, 35_000, 50_000, 1_200_000])
print(np.log10(incomes).round(2))`,
        output: `[0.84 0.16 0.  ]
[4.3  4.54 4.7  6.08]`,
      },
      mistakes: [
        "Running PCA on unscaled features: the largest-unit feature dominates.",
        "Taking the log of zero or negative values (use log1p or Yeo-Johnson).",
        "Assuming the top components are the most useful for prediction; they are the most variable.",
      ],
      tryIt: "Run PCA on the 64-pixel digits dataset and find how many components keep 90% of the variance.",
      refs: [
        { book: "brownlee-data-prep", where: "Part V: Make Distributions More Gaussian; Part VII: PCA, LDA and SVD" },
        { book: "zheng-feature-eng", where: "Ch. 6 Dimensionality Reduction with PCA" },
      ],
      quiz: [
        { q: "PCA's first component points in the direction of…", options: ["greatest variance", "the target", "the first column", "smallest variance"], why: "Each component captures as much remaining variance as possible." },
        { q: "What is log₁₀(1000)?", answer: 3, why: "10³ = 1000." },
        { q: "The first two components explain 0.70 and 0.20 of the variance. What percent do they explain together?", answer: 90, unit: "%", why: "0.70 + 0.20 = 0.90." },
        { q: "Which helps a strongly right-skewed feature like income?", options: ["A log or power transform", "One-hot encoding", "Sorting it", "Removing the column"], why: "Logs compress the long right tail." },
        { q: "LDA differs from PCA because it…", options: ["uses the class labels", "only works on images", "needs no data", "always keeps all components"], why: "It looks for directions that separate the classes." },
      ],
    },
  ],
};
