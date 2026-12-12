import { py, type Exercise } from "./types";

export const M4: Exercise[] = [
  {
    lesson: "data-leakage",
    title: "Scale without peeking",
    task: "Finish `scale(train, test)`: learn the min and max from the TRAINING data only, then apply that same scaling to both sets. Return `(train_scaled, test_scaled)`. Test values may fall outside 0…1, and that's fine.",
    starter: py`
import numpy as np

def scale(train, test):
    both = np.concatenate([train, test])
    lo, hi = both.min(), both.max()        # this peeks at the test set!
    return (train - lo) / (hi - lo), (test - lo) / (hi - lo)

tr, te = scale(np.array([10.0, 20, 30]), np.array([40.0]))
print(tr, te)
`,
    solution: py`
import numpy as np

def scale(train, test):
    lo, hi = train.min(), train.max()      # learned from train only
    return (train - lo) / (hi - lo), (test - lo) / (hi - lo)

tr, te = scale(np.array([10.0, 20, 30]), np.array([40.0]))
print(tr, te)
`,
    checks: [
      { label: "Train becomes 0…1", code: py`tr, te = scale(np.array([10.0, 20, 30]), np.array([40.0]))
_close(tr, np.array([0, 0.5, 1]), "scaled train")` },
      { label: "Test uses the train's min and max", code: py`tr, te = scale(np.array([10.0, 20, 30]), np.array([40.0, 0.0]))
_close(te, np.array([1.5, -0.5]), "scaled test (it may leave 0…1)")` },
    ],
    hints: ["Anything you `.min()` or `.max()` over must come from `train` alone.", "At prediction time you won't have the test set, so the scaling can't depend on it."],
  },
  {
    lesson: "cleaning-and-outliers",
    title: "IQR outlier hunter",
    task: "Finish `iqr_outliers(values)`: return the values below Q1 − 1.5·IQR or above Q3 + 1.5·IQR, in their original order. Use `np.percentile` for Q1 (25) and Q3 (75).",
    starter: py`
import numpy as np

def iqr_outliers(values):
    v = np.asarray(values, dtype=float)
    mean, std = v.mean(), v.std()
    return [x for x in values if abs(x - mean) > 3 * std]

print(iqr_outliers([11, 12, 13, 13, 14, 14, 15, 15, 16, 17, 18, 45]))
`,
    solution: py`
import numpy as np

def iqr_outliers(values):
    v = np.asarray(values, dtype=float)
    q1, q3 = np.percentile(v, [25, 75])
    iqr = q3 - q1
    lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
    return [x for x in values if x < lo or x > hi]

print(iqr_outliers([11, 12, 13, 13, 14, 14, 15, 15, 16, 17, 18, 45]))
`,
    checks: [
      { label: "Finds the big one", code: py`_eq(iqr_outliers([11, 12, 13, 13, 14, 14, 15, 15, 16, 17, 18, 30]), [30], "outliers")` },
      { label: "Finds both ends, in order", code: py`_eq(iqr_outliers([-40, 10, 11, 12, 13, 14, 15, 90]), [-40, 90], "outliers")` },
      { label: "Clean data → nothing flagged", code: py`_eq(iqr_outliers([1, 2, 3, 4, 5, 6]), [], "outliers")` },
    ],
    hints: ["`q1, q3 = np.percentile(v, [25, 75])` and `iqr = q3 - q1`.", "The z-score rule (mean ± 3 std) gets fooled because the outlier itself stretches the std."],
  },
  {
    lesson: "missing-values",
    title: "Median imputer",
    task: "Finish `impute_median(values)`: replace every `None` with the median of the values that are present, and return a list of floats.",
    starter: py`
import numpy as np

def impute_median(values):
    return [0.0 if v is None else float(v) for v in values]

print(impute_median([4, None, 10, 6, None]))
`,
    solution: py`
import numpy as np

def impute_median(values):
    present = [v for v in values if v is not None]
    med = float(np.median(present))
    return [med if v is None else float(v) for v in values]

print(impute_median([4, None, 10, 6, None]))
`,
    checks: [
      { label: "Gaps get the median", code: py`_close(impute_median([4, None, 10, 6, None]), [4, 6, 10, 6, 6], "impute_median([4, None, 10, 6, None])")` },
      { label: "Median of an even count", code: py`_close(impute_median([1, 3, None, 100, 7]), [1, 3, 5, 100, 7], "impute_median([1, 3, None, 100, 7])")` },
    ],
    hints: ["First collect the values that are not None.", "`np.median(present)` is robust: the 100 doesn't drag it up the way it would drag a mean."],
  },
  {
    lesson: "feature-scaling",
    title: "Standard scaler from scratch",
    task: "Finish `standardize(X)`: for each column, subtract its mean and divide by its standard deviation, so every column has mean 0 and std 1.",
    starter: py`
import numpy as np

def standardize(X):
    X = np.asarray(X, dtype=float)
    return (X - X.mean(axis=0))

X = np.array([[1, 100], [2, 200], [3, 300]])
print(standardize(X))
`,
    solution: py`
import numpy as np

def standardize(X):
    X = np.asarray(X, dtype=float)
    return (X - X.mean(axis=0)) / X.std(axis=0)

X = np.array([[1, 100], [2, 200], [3, 300]])
print(standardize(X))
`,
    checks: [
      { label: "Means are 0, stds are 1", code: py`R = standardize(np.array([[1, 100], [2, 200], [3, 300], [10, 50]]))
_close(R.mean(axis=0), np.zeros(2), "column means")
_close(R.std(axis=0), np.ones(2), "column stds")` },
      { label: "Exact values", code: py`_close(standardize(np.array([[0.0], [2.0]])), np.array([[-1.0], [1.0]]), "standardize([[0], [2]])")` },
    ],
    hints: ["Mean per column: `X.mean(axis=0)`. Std per column: `X.std(axis=0)`.", "After subtracting the mean, divide by the std, column by column."],
  },
  {
    lesson: "encoding-categories",
    title: "One-hot encoder",
    task: "Finish `one_hot(values)`: return `(categories, rows)` where categories are the distinct values sorted A→Z, and each row is a list of 0s with a single 1 in that value's column.",
    starter: py`
def one_hot(values):
    categories = sorted(set(values))
    rows = [[categories.index(v)] for v in values]   # a number, not one-hot
    return categories, rows

print(one_hot(["red", "blue", "red", "green"]))
`,
    solution: py`
def one_hot(values):
    categories = sorted(set(values))
    rows = []
    for v in values:
        row = [0] * len(categories)
        row[categories.index(v)] = 1
        rows.append(row)
    return categories, rows

print(one_hot(["red", "blue", "red", "green"]))
`,
    checks: [
      { label: "Sorted categories", code: py`_eq(one_hot(["red", "blue", "red", "green"])[0], ["blue", "green", "red"], "categories")` },
      { label: "One 1 per row, in the right place", code: py`_eq(one_hot(["red", "blue", "red", "green"])[1], [[0, 0, 1], [1, 0, 0], [0, 0, 1], [0, 1, 0]], "rows")` },
      { label: "Another set of values", code: py`cats, rows = one_hot(["cat", "dog"])
_eq(rows, [[1, 0], [0, 1]], "rows for cat, dog")` },
    ],
    hints: ["Start each row as `[0] * len(categories)`.", "Then set a single 1 at `categories.index(v)`."],
  },
  {
    lesson: "feature-selection",
    title: "Pick the strongest features",
    task: "Finish `top_features(X, y, k)`: score each column by the absolute correlation with y and return the indices of the k best columns, strongest first.",
    starter: py`
import numpy as np

def top_features(X, y, k):
    return list(range(k))     # just the first k columns

rng = np.random.default_rng(0)
y = rng.normal(size=200)
X = np.column_stack([rng.normal(size=200), y * 2 + rng.normal(size=200) * 0.1, -y + rng.normal(size=200) * 0.5])
print(top_features(X, y, 2))
`,
    solution: py`
import numpy as np

def top_features(X, y, k):
    scores = [abs(np.corrcoef(X[:, j], y)[0, 1]) for j in range(X.shape[1])]
    return [int(j) for j in np.argsort(scores)[::-1][:k]]

rng = np.random.default_rng(0)
y = rng.normal(size=200)
X = np.column_stack([rng.normal(size=200), y * 2 + rng.normal(size=200) * 0.1, -y + rng.normal(size=200) * 0.5])
print(top_features(X, y, 2))
`,
    checks: [
      { label: "Finds the two useful columns", code: py`rng = np.random.default_rng(5)
yy = rng.normal(size=300)
XX = np.column_stack([rng.normal(size=300), -yy + rng.normal(size=300) * 0.3, rng.normal(size=300), yy * 3 + rng.normal(size=300) * 0.1])
_eq(top_features(XX, yy, 2), [3, 1], "top_features(X, y, 2)")` },
      { label: "Negative correlation counts too", code: py`yy = np.arange(50.0)
XX = np.column_stack([np.sin(yy), -yy])
_eq(top_features(XX, yy, 1), [1], "top_features(X, y, 1)")` },
    ],
    hints: ["`np.corrcoef(a, b)[0, 1]` is the correlation between two columns.", "Use `abs(...)`: a column that goes DOWN when y goes up is just as useful. `np.argsort(scores)[::-1]` sorts biggest first."],
  },
  {
    lesson: "discretization",
    title: "Ages into groups",
    task: "Finish `age_group(ages)`: return `\"child\"` for ages under 13, `\"teen\"` for 13 to 17, and `\"adult\"` for 18 and over, one label per age.",
    starter: py`
def age_group(ages):
    out = []
    for a in ages:
        if a < 13:
            out.append("child")
        else:
            out.append("adult")
    return out

print(age_group([8, 13, 17, 18, 40]))
`,
    solution: py`
def age_group(ages):
    out = []
    for a in ages:
        if a < 13:
            out.append("child")
        elif a < 18:
            out.append("teen")
        else:
            out.append("adult")
    return out

print(age_group([8, 13, 17, 18, 40]))
`,
    checks: [
      { label: "Edges land in the right bin", code: py`_eq(age_group([12, 13, 17, 18]), ["child", "teen", "teen", "adult"], "age_group([12, 13, 17, 18])")` },
      { label: "A longer list", code: py`_eq(age_group([0, 5, 15, 30, 70]), ["child", "child", "teen", "adult", "adult"], "age_group(...)")` },
    ],
    hints: ["You need three bins, so three branches: `if`, `elif`, `else`.", "Check the edges: 13 is a teen, 17 is a teen, 18 is an adult. (`pd.cut` with bins does the same.)"],
  },
  {
    lesson: "transforms-and-pca",
    title: "Find the first principal component",
    task: "Finish `first_component(X)`: centre the data, then return the unit-length direction of greatest variance (the first principal component). Its sign doesn't matter.",
    starter: py`
import numpy as np

def first_component(X):
    X = np.asarray(X, dtype=float)
    return np.array([1.0, 0.0])    # always points along x

rng = np.random.default_rng(0)
t = rng.normal(size=300)
X = np.column_stack([t, t + rng.normal(size=300) * 0.1])
print(first_component(X))
`,
    solution: py`
import numpy as np

def first_component(X):
    X = np.asarray(X, dtype=float)
    Xc = X - X.mean(axis=0)
    _, _, Vt = np.linalg.svd(Xc, full_matrices=False)
    return Vt[0]

rng = np.random.default_rng(0)
t = rng.normal(size=300)
X = np.column_stack([t, t + rng.normal(size=300) * 0.1])
print(first_component(X))
`,
    checks: [
      { label: "Points along the diagonal", code: py`rng = np.random.default_rng(1)
t = rng.normal(size=400)
v = first_component(np.column_stack([t, t + rng.normal(size=400) * 0.05]) + 50)
assert abs(abs(float(v @ np.array([1, 1]) / np.sqrt(2))) - 1) < 0.01, f"Got {v}. The cloud stretches along (1, 1)/√2."` },
      { label: "Unit length", code: py`v = first_component(np.random.default_rng(2).normal(size=(100, 3)) * [5, 1, 1])
_close(float(np.linalg.norm(v)), 1.0, "length of the direction", tol=1e-6)` },
      { label: "Ignores where the cloud sits", code: py`rng = np.random.default_rng(3)
t = rng.normal(size=300)
v = first_component(np.column_stack([t * 0.1, t * 3]) + [1000, -1000])
assert abs(abs(float(v[1])) - 1) < 0.01, f"Got {v}. Did you centre the data first?"` },
    ],
    hints: ["Centre first: `Xc = X - X.mean(axis=0)`. Otherwise the 'direction' just points at the cloud's position.", "`np.linalg.svd(Xc)` returns U, S, Vt. The first row of Vt is the first principal component."],
  },
];
