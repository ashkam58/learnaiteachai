import { py, type Exercise } from "./types";

export const M6: Exercise[] = [
  {
    lesson: "supervised-learning",
    title: "Shuffle, then split",
    task: "Finish `split(X, y, test_size, seed)`: shuffle the rows with `np.random.default_rng(seed).permutation`, keep each X row paired with its y, and return `X_train, X_test, y_train, y_test` with `round(len(X) * test_size)` rows in the test set.",
    starter: py`
import numpy as np

def split(X, y, test_size=0.25, seed=0):
    n_test = round(len(X) * test_size)
    return X[n_test:], X[:n_test], y[n_test:], y[:n_test]   # no shuffle!

X = np.arange(20).reshape(10, 2)
y = np.arange(10)
print(split(X, y, 0.3, seed=1))
`,
    solution: py`
import numpy as np

def split(X, y, test_size=0.25, seed=0):
    n_test = round(len(X) * test_size)
    order = np.random.default_rng(seed).permutation(len(X))
    test, train = order[:n_test], order[n_test:]
    return X[train], X[test], y[train], y[test]

X = np.arange(20).reshape(10, 2)
y = np.arange(10)
print(split(X, y, 0.3, seed=1))
`,
    checks: [
      { label: "Right sizes", code: py`X = np.arange(40).reshape(20, 2); y = np.arange(20)
a, b, c, d = split(X, y, 0.25, seed=0)
_eq((len(a), len(b), len(c), len(d)), (15, 5, 15, 5), "sizes")` },
      { label: "Rows stay paired with labels", code: py`X = np.arange(40).reshape(20, 2); y = np.arange(20)
a, b, c, d = split(X, y, 0.25, seed=4)
assert (a[:, 0] // 2 == c).all() and (b[:, 0] // 2 == d).all(), "Each X row must keep its own y. Shuffle both with the SAME order."` },
      { label: "Actually shuffled", code: py`X = np.arange(200).reshape(100, 2); y = np.arange(100)
_, _, _, d = split(X, y, 0.2, seed=7)
assert sorted(d.tolist()) != list(range(20)), "The test set is just the first rows. Shuffle before splitting."` },
    ],
    hints: ["`order = np.random.default_rng(seed).permutation(len(X))` is a shuffled list of row numbers.", "Index BOTH arrays with the same order: `X[order]` and `y[order]` stay lined up."],
  },
  {
    lesson: "k-nearest-neighbours",
    title: "k-NN from scratch",
    task: "Finish `knn_predict(X_train, y_train, x, k)`: find the k training points closest to x (Euclidean distance) and return the most common label among them.",
    starter: py`
import numpy as np
from collections import Counter

def knn_predict(X_train, y_train, x, k=3):
    d = np.linalg.norm(X_train - x, axis=1)
    nearest = np.argsort(d)[:1]            # only ever looks at 1 neighbour
    return Counter(y_train[nearest]).most_common(1)[0][0]

X = np.array([[1, 1], [1, 2], [2, 1], [6, 6], [7, 6], [6, 7]])
y = np.array(["lemon", "lemon", "lemon", "orange", "orange", "orange"])
print(knn_predict(X, y, np.array([2, 2]), k=3))
`,
    solution: py`
import numpy as np
from collections import Counter

def knn_predict(X_train, y_train, x, k=3):
    d = np.linalg.norm(X_train - x, axis=1)
    nearest = np.argsort(d)[:k]
    return Counter(y_train[nearest]).most_common(1)[0][0]

X = np.array([[1, 1], [1, 2], [2, 1], [6, 6], [7, 6], [6, 7]])
y = np.array(["lemon", "lemon", "lemon", "orange", "orange", "orange"])
print(knn_predict(X, y, np.array([2, 2]), k=3))
`,
    checks: [
      { label: "Easy points", code: py`X = np.array([[1, 1], [1, 2], [2, 1], [6, 6], [7, 6], [6, 7]])
y = np.array(["lemon", "lemon", "lemon", "orange", "orange", "orange"])
_eq(str(knn_predict(X, y, np.array([2, 2]), 3)), "lemon", "near the lemons")
_eq(str(knn_predict(X, y, np.array([6, 5]), 3)), "orange", "near the oranges")` },
      { label: "k really matters", code: py`X = np.array([[0.0], [2.1], [2.2], [-2.3]])
y = np.array(["A", "B", "B", "A"])
_eq(str(knn_predict(X, y, np.array([0.5]), 1)), "A", "k=1")
_eq(str(knn_predict(X, y, np.array([0.5]), 3)), "B", "k=3 (two of the three nearest are B)")` },
    ],
    hints: ["`np.argsort(d)` lists row numbers from nearest to farthest.", "Take the first k of them, not the first 1: `np.argsort(d)[:k]`."],
  },
  {
    lesson: "linear-models",
    title: "Fit a line by least squares",
    task: "Finish `fit_line(x, y)`: return `(slope, intercept)` of the best straight line, using slope = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)² and intercept = ȳ − slope·x̄.",
    starter: py`
import numpy as np

def fit_line(x, y):
    x = np.asarray(x, dtype=float); y = np.asarray(y, dtype=float)
    slope = (y[-1] - y[0]) / (x[-1] - x[0])     # just the two end points
    intercept = y[0] - slope * x[0]
    return slope, intercept

print(fit_line([1, 2, 3, 4], [3, 5, 7, 9]))
`,
    solution: py`
import numpy as np

def fit_line(x, y):
    x = np.asarray(x, dtype=float); y = np.asarray(y, dtype=float)
    xm, ym = x.mean(), y.mean()
    slope = ((x - xm) * (y - ym)).sum() / ((x - xm) ** 2).sum()
    intercept = ym - slope * xm
    return float(slope), float(intercept)

print(fit_line([1, 2, 3, 4], [3, 5, 7, 9]))
`,
    checks: [
      { label: "A perfect line", code: py`_close(fit_line([1, 2, 3, 4], [3, 5, 7, 9]), (2.0, 1.0), "fit_line on y = 2x + 1")` },
      { label: "Noisy data matches np.polyfit", code: py`rng = np.random.default_rng(0)
x = rng.uniform(0, 10, 50); y = 3 * x - 4 + rng.normal(0, 2, 50)
y[0] += 40   # one weird point at the start
s, b = np.polyfit(x, y, 1)
_close(fit_line(x, y), (s, b), "fit_line on noisy data", tol=1e-6)` },
    ],
    hints: ["Work out the means `x.mean()` and `y.mean()` first.", "Two end points ignore all the other data. Least squares uses every point."],
  },
  {
    lesson: "naive-bayes",
    title: "Is it spam?",
    task: "Finish `p_spam(prior, like_spam, like_ham)`. `prior` is P(spam). The two lists give P(word | spam) and P(word | ham) for each word in the message. Assume the words are independent (that's the 'naive' part) and return P(spam | message).",
    starter: py`
def p_spam(prior, like_spam, like_ham):
    s = prior
    h = 1 - prior
    for p in like_spam:
        s *= p
    return s   # forgot ham, and forgot to divide

print(p_spam(0.3, [0.8, 0.6], [0.1, 0.3]))
`,
    solution: py`
def p_spam(prior, like_spam, like_ham):
    s = prior
    h = 1 - prior
    for ps, ph in zip(like_spam, like_ham):
        s *= ps
        h *= ph
    return s / (s + h)

print(p_spam(0.3, [0.8, 0.6], [0.1, 0.3]))
`,
    checks: [
      { label: "Two spammy words", code: py`_close(p_spam(0.3, [0.8, 0.6], [0.1, 0.3]), 0.144 / (0.144 + 0.021), "p_spam(0.3, [0.8, 0.6], [0.1, 0.3])")` },
      { label: "No words → just the prior", code: py`_close(p_spam(0.25, [], []), 0.25, "p_spam with no words")` },
      { label: "Hammy words pull it down", code: py`assert p_spam(0.5, [0.1], [0.9]) < 0.5, "A word that's much more common in ham should make spam LESS likely"` },
    ],
    hints: ["Keep two running products: prior × each P(word | spam), and (1 − prior) × each P(word | ham).", "Bayes' rule: divide the spam product by the total of both products."],
  },
  {
    lesson: "trees-and-ensembles",
    title: "Gini and the best split",
    task: "Finish `gini(labels)` (1 − Σ pᵢ² over the classes) and `best_split(xs, ys)`: try a threshold halfway between each pair of neighbouring sorted x values and return the one with the lowest size-weighted Gini of the two sides.",
    starter: py`
from collections import Counter

def gini(labels):
    return 0.0

def best_split(xs, ys):
    pts = sorted(zip(xs, ys))
    best_t, best_score = None, float("inf")
    for i in range(1, len(pts)):
        t = (pts[i - 1][0] + pts[i][0]) / 2
        left = [y for x, y in pts if x < t]
        right = [y for x, y in pts if x >= t]
        score = (len(left) * gini(left) + len(right) * gini(right)) / len(pts)
        if score < best_score:
            best_t, best_score = t, score
    return best_t

print(gini(["a", "a", "b", "b"]), best_split([1, 2, 3, 10, 11, 12], ["L", "L", "L", "O", "O", "O"]))
`,
    solution: py`
from collections import Counter

def gini(labels):
    n = len(labels)
    if n == 0:
        return 0.0
    return 1.0 - sum((c / n) ** 2 for c in Counter(labels).values())

def best_split(xs, ys):
    pts = sorted(zip(xs, ys))
    best_t, best_score = None, float("inf")
    for i in range(1, len(pts)):
        t = (pts[i - 1][0] + pts[i][0]) / 2
        left = [y for x, y in pts if x < t]
        right = [y for x, y in pts if x >= t]
        score = (len(left) * gini(left) + len(right) * gini(right)) / len(pts)
        if score < best_score:
            best_t, best_score = t, score
    return best_t

print(gini(["a", "a", "b", "b"]), best_split([1, 2, 3, 10, 11, 12], ["L", "L", "L", "O", "O", "O"]))
`,
    checks: [
      { label: "Gini of mixed and pure groups", code: py`_close(gini(["a", "a", "b", "b"]), 0.5, "gini of half/half")
_close(gini(["a", "a", "a"]), 0.0, "gini of a pure group")
_close(gini(["a", "b", "c"]), 2 / 3, "gini of three classes")` },
      { label: "Finds the clean gap", code: py`_close(best_split([1, 2, 3, 10, 11, 12], ["L", "L", "L", "O", "O", "O"]), 6.5, "best threshold")` },
      { label: "Picks the least-mixed split", code: py`_close(best_split([1, 2, 3, 4, 5, 6], ["a", "a", "b", "a", "b", "b"]), 2.5, "best threshold")` },
    ],
    hints: ["`Counter(labels).values()` gives the count of each class; divide by n to get each pᵢ.", "An empty side has Gini 0 (guard against dividing by zero)."],
  },
  {
    lesson: "regression-trees",
    title: "A one-split regression tree",
    task: "Finish `fit_stump(xs, ys)`: try a threshold between each pair of neighbouring sorted x values, predict the mean y on each side, and return `(threshold, left_mean, right_mean)` with the smallest total squared error.",
    starter: py`
def fit_stump(xs, ys):
    pts = sorted(zip(xs, ys))
    mid = len(pts) // 2
    t = (pts[mid - 1][0] + pts[mid][0]) / 2      # always splits in the middle
    left = [y for x, y in pts if x < t]
    right = [y for x, y in pts if x >= t]
    return t, sum(left) / len(left), sum(right) / len(right)

print(fit_stump([1, 2, 3, 4, 5, 6], [5, 5, 5, 5, 20, 20]))
`,
    solution: py`
def fit_stump(xs, ys):
    pts = sorted(zip(xs, ys))
    best = None
    for i in range(1, len(pts)):
        t = (pts[i - 1][0] + pts[i][0]) / 2
        left = [y for x, y in pts if x < t]
        right = [y for x, y in pts if x >= t]
        lm, rm = sum(left) / len(left), sum(right) / len(right)
        sse = sum((y - lm) ** 2 for y in left) + sum((y - rm) ** 2 for y in right)
        if best is None or sse < best[0]:
            best = (sse, t, lm, rm)
    return best[1], best[2], best[3]

print(fit_stump([1, 2, 3, 4, 5, 6], [5, 5, 5, 5, 20, 20]))
`,
    checks: [
      { label: "Splits where the values jump", code: py`_close(fit_stump([1, 2, 3, 4, 5, 6], [5, 5, 5, 5, 20, 20]), (4.5, 5.0, 20.0), "fit_stump(...)")` },
      { label: "Unsorted input", code: py`_close(fit_stump([9, 1, 8, 2], [100, 0, 90, 10]), (5.0, 5.0, 95.0), "fit_stump(...)")` },
    ],
    hints: ["For each threshold, the best prediction on a side is that side's mean.", "Score each threshold by the sum of squared errors on both sides and keep the smallest."],
  },
  {
    lesson: "support-vector-machines",
    title: "Hinge loss",
    task: "Labels are +1 or −1. Finish `hinge_loss(w, b, X, y)`: the average of max(0, 1 − y·(w·x + b)) over all points. Points safely outside the margin cost 0.",
    starter: py`
import numpy as np

def hinge_loss(w, b, X, y):
    scores = X @ w + b
    return float(np.mean(1 - y * scores))      # forgot the max(0, ...)

X = np.array([[2.0, 0], [0.5, 0], [-2, 0]])
y = np.array([1, 1, -1])
print(hinge_loss(np.array([1.0, 0]), 0.0, X, y))
`,
    solution: py`
import numpy as np

def hinge_loss(w, b, X, y):
    scores = X @ w + b
    return float(np.mean(np.maximum(0, 1 - y * scores)))

X = np.array([[2.0, 0], [0.5, 0], [-2, 0]])
y = np.array([1, 1, -1])
print(hinge_loss(np.array([1.0, 0]), 0.0, X, y))
`,
    checks: [
      { label: "Only the point inside the margin costs", code: py`X = np.array([[2.0, 0], [0.5, 0], [-2, 0]]); y = np.array([1, 1, -1])
_close(hinge_loss(np.array([1.0, 0]), 0.0, X, y), 0.5 / 3, "hinge loss")` },
      { label: "A wrong-side point costs more than 1", code: py`_close(hinge_loss(np.array([1.0]), 0.0, np.array([[-1.0]]), np.array([1])), 2.0, "hinge loss of a misclassified point")` },
    ],
    hints: ["Points with y·score ≥ 1 are safe: their loss should be 0, not negative.", "`np.maximum(0, values)` replaces every negative value with 0."],
  },
  {
    lesson: "neural-networks",
    title: "Forward pass",
    task: "Finish `forward(x, W1, b1, W2, b2)`: hidden = ReLU(x·W1 + b1), output = sigmoid(hidden·W2 + b2). Return the output.",
    starter: py`
import numpy as np

def relu(z):
    return np.maximum(0, z)

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def forward(x, W1, b1, W2, b2):
    hidden = x @ W1 + b1          # forgot the activation
    return sigmoid(hidden @ W2 + b2)

W1 = np.array([[1.0, -1.0], [1.0, -1.0]]); b1 = np.array([0.0, 0.0])
W2 = np.array([1.0, 1.0]); b2 = -1.0
print(forward(np.array([1.0, 1.0]), W1, b1, W2, b2))
`,
    solution: py`
import numpy as np

def relu(z):
    return np.maximum(0, z)

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def forward(x, W1, b1, W2, b2):
    hidden = relu(x @ W1 + b1)
    return sigmoid(hidden @ W2 + b2)

W1 = np.array([[1.0, -1.0], [1.0, -1.0]]); b1 = np.array([0.0, 0.0])
W2 = np.array([1.0, 1.0]); b2 = -1.0
print(forward(np.array([1.0, 1.0]), W1, b1, W2, b2))
`,
    checks: [
      { label: "ReLU clips the negative neuron", code: py`W1 = np.array([[1.0, -1.0], [1.0, -1.0]]); b1 = np.zeros(2); W2 = np.array([1.0, 1.0])
_close(float(forward(np.array([1.0, 1.0]), W1, b1, W2, -1.0)), 1 / (1 + np.exp(-1.0)), "forward([1, 1])")` },
      { label: "Works on a batch of inputs", code: py`W1 = np.eye(2); b1 = np.array([0.0, -5.0]); W2 = np.array([2.0, 3.0])
out = forward(np.array([[1.0, 1.0], [0.0, 0.0]]), W1, b1, W2, 0.0)
_close(out, 1 / (1 + np.exp(-np.array([2.0, 0.0]))), "forward on 2 inputs")` },
    ],
    hints: ["Apply `relu(...)` to the hidden layer before passing it on.", "Without an activation, two layers collapse into one straight-line model."],
  },
  {
    lesson: "training-neural-networks",
    title: "Train a neuron",
    task: "Finish `train(X, y, lr, epochs)`: gradient descent for one sigmoid neuron (logistic regression). Each epoch: p = sigmoid(X·w + b), error = p − y, w −= lr · Xᵀ·error / n, b −= lr · mean(error). Return `(w, b)`.",
    starter: py`
import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def train(X, y, lr=0.5, epochs=2000):
    w = np.zeros(X.shape[1]); b = 0.0
    for _ in range(epochs):
        p = sigmoid(X @ w + b)
        error = p - y
        # TODO: nudge w and b downhill
    return w, b

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
y = np.array([0, 0, 0, 1], dtype=float)          # AND
w, b = train(X, y)
print((sigmoid(X @ w + b) > 0.5).astype(int))
`,
    solution: py`
import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def train(X, y, lr=0.5, epochs=2000):
    w = np.zeros(X.shape[1]); b = 0.0
    n = len(y)
    for _ in range(epochs):
        p = sigmoid(X @ w + b)
        error = p - y
        w -= lr * (X.T @ error) / n
        b -= lr * error.mean()
    return w, b

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
y = np.array([0, 0, 0, 1], dtype=float)          # AND
w, b = train(X, y)
print((sigmoid(X @ w + b) > 0.5).astype(int))
`,
    checks: [
      { label: "Learns AND", code: py`X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float); y = np.array([0, 0, 0, 1], dtype=float)
w, b = train(X, y)
_eq(((1 / (1 + np.exp(-(X @ w + b)))) > 0.5).astype(int).tolist(), [0, 0, 0, 1], "predictions for AND")` },
      { label: "Learns OR too", code: py`X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float); y = np.array([0, 1, 1, 1], dtype=float)
w, b = train(X, y, lr=1.0, epochs=1000)
_eq(((1 / (1 + np.exp(-(X @ w + b)))) > 0.5).astype(int).tolist(), [0, 1, 1, 1], "predictions for OR")` },
    ],
    hints: ["The gradient for w is `X.T @ error / n`; for b it's `error.mean()`.", "Go DOWNHILL: subtract `lr *` gradient."],
  },
  {
    lesson: "clustering",
    title: "k-means, start to finish",
    task: "Finish `kmeans(points, k, steps)`: start with the first k points as centers, then repeat: assign every point to its nearest center, and move each center to the mean of its points. Return `(centers, labels)`.",
    starter: py`
import numpy as np

def kmeans(points, k, steps=10):
    points = np.asarray(points, dtype=float)
    centers = points[:k].copy()
    labels = np.zeros(len(points), dtype=int)
    for _ in range(steps):
        d = np.linalg.norm(points[:, None] - centers[None], axis=2)
        labels = d.argmin(axis=1)
        # TODO: move each center to the mean of its points
    return centers, labels

pts = [[1, 1], [9, 9], [1.5, 2], [8, 8], [1, 0.5], [9, 8.5]]
print(kmeans(pts, 2))
`,
    solution: py`
import numpy as np

def kmeans(points, k, steps=10):
    points = np.asarray(points, dtype=float)
    centers = points[:k].copy()
    labels = np.zeros(len(points), dtype=int)
    for _ in range(steps):
        d = np.linalg.norm(points[:, None] - centers[None], axis=2)
        labels = d.argmin(axis=1)
        for j in range(k):
            if (labels == j).any():
                centers[j] = points[labels == j].mean(axis=0)
    return centers, labels

pts = [[1, 1], [9, 9], [1.5, 2], [8, 8], [1, 0.5], [9, 8.5]]
print(kmeans(pts, 2))
`,
    checks: [
      { label: "Centers land in the middle of each blob", code: py`c, lab = kmeans([[1, 1], [9, 9], [1.5, 2], [8, 8], [1, 0.5], [9, 8.5]], 2)
_close(c, np.array([[7 / 6, 7 / 6], [26 / 3, 25.5 / 3]]), "centers")` },
      { label: "Same blob, same label", code: py`c, lab = kmeans([[0, 0], [10, 0], [0, 1], [10, 1], [1, 0], [11, 1]], 2)
_eq(lab.tolist(), [0, 1, 0, 1, 0, 1], "labels")` },
    ],
    hints: ["`points[labels == j]` picks the points assigned to center j.", "Move the center to their mean: `.mean(axis=0)`. Skip a center that got no points."],
  },
  {
    lesson: "cross-validation-grid-search",
    title: "K-fold splitter",
    task: "Finish `kfold(n, k)`: split row numbers 0…n−1 into k contiguous test folds (the first `n % k` folds get one extra row) and return a list of `(train_indices, test_indices)` pairs.",
    starter: py`
def kfold(n, k):
    size = n // k
    folds = []
    for i in range(k):
        test = list(range(i * size, (i + 1) * size))
        train = [j for j in range(n) if j not in test]
        folds.append((train, test))
    return folds        # loses the leftover rows when n % k != 0

for train, test in kfold(10, 3):
    print(test)
`,
    solution: py`
def kfold(n, k):
    folds = []
    start = 0
    for i in range(k):
        size = n // k + (1 if i < n % k else 0)
        test = list(range(start, start + size))
        train = [j for j in range(n) if not (start <= j < start + size)]
        folds.append((train, test))
        start += size
    return folds

for train, test in kfold(10, 3):
    print(test)
`,
    checks: [
      { label: "Every row is tested exactly once", code: py`tests = [t for _, t in kfold(10, 3)]
_eq(sorted(sum(tests, [])), list(range(10)), "all test rows together")
_eq([len(t) for t in tests], [4, 3, 3], "fold sizes")` },
      { label: "Train and test never overlap", code: py`for tr, te in kfold(23, 5):
    assert not set(tr) & set(te), "a row is in both train and test"
    _eq(len(tr) + len(te), 23, "train + test size")` },
    ],
    hints: ["Fold i has `n // k` rows, plus 1 extra when `i < n % k`.", "Keep a running `start` so each fold begins where the last one ended."],
  },
  {
    lesson: "evaluation-metrics",
    title: "Precision, recall, F1",
    task: "Finish `prf(y_true, y_pred)` for labels 1 (positive) and 0: return `(precision, recall, f1)`. If a value would divide by zero, return 0.0 for it.",
    starter: py`
def prf(y_true, y_pred):
    correct = sum(t == p for t, p in zip(y_true, y_pred))
    acc = correct / len(y_true)
    return acc, acc, acc          # accuracy isn't precision or recall

print(prf([1, 0, 1, 1, 0], [1, 1, 0, 1, 0]))
`,
    solution: py`
def prf(y_true, y_pred):
    tp = sum(t == 1 and p == 1 for t, p in zip(y_true, y_pred))
    fp = sum(t == 0 and p == 1 for t, p in zip(y_true, y_pred))
    fn = sum(t == 1 and p == 0 for t, p in zip(y_true, y_pred))
    precision = tp / (tp + fp) if tp + fp else 0.0
    recall = tp / (tp + fn) if tp + fn else 0.0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
    return precision, recall, f1

print(prf([1, 0, 1, 1, 0], [1, 1, 0, 1, 0]))
`,
    checks: [
      { label: "The example", code: py`_close(prf([1, 0, 1, 1, 0], [1, 1, 0, 1, 0]), (2 / 3, 2 / 3, 2 / 3), "prf(example)")` },
      { label: "A lazy 'always no' model", code: py`_close(prf([1, 0, 0, 0, 0, 0, 0, 0, 0, 1], [0] * 10), (0.0, 0.0, 0.0), "prf when nothing is predicted positive")` },
      { label: "High precision, low recall", code: py`_close(prf([1, 1, 1, 1, 0], [1, 0, 0, 0, 0]), (1.0, 0.25, 0.4), "prf(cautious model)")` },
    ],
    hints: ["Count tp (said yes, was yes), fp (said yes, was no) and fn (said no, was yes).", "precision = tp / (tp + fp), recall = tp / (tp + fn), F1 = 2PR / (P + R)."],
  },
  {
    lesson: "pipelines",
    title: "A pipeline that can't leak",
    task: "Finish `make_model()`: return a scikit-learn `Pipeline` that first scales with `StandardScaler` and then classifies with `LogisticRegression(max_iter=1000)`. Run it to see its cross-validated accuracy on the iris flowers (loading scikit-learn the first time takes a few seconds).",
    starter: py`
from sklearn.datasets import load_iris
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

def make_model():
    return LogisticRegression(max_iter=1000)    # no scaling step yet

X, y = load_iris(return_X_y=True)
print(cross_val_score(make_model(), X, y, cv=5).mean().round(3))
`,
    solution: py`
from sklearn.datasets import load_iris
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

def make_model():
    return Pipeline([
        ("scale", StandardScaler()),
        ("model", LogisticRegression(max_iter=1000)),
    ])

X, y = load_iris(return_X_y=True)
print(cross_val_score(make_model(), X, y, cv=5).mean().round(3))
`,
    checks: [
      { label: "It's a Pipeline: scaler, then model", code: py`m = make_model()
assert isinstance(m, Pipeline), "Return a Pipeline([...])"
assert isinstance(m.steps[0][1], StandardScaler), "Step 1 should be StandardScaler()"
assert isinstance(m.steps[-1][1], LogisticRegression), "The last step should be LogisticRegression"` },
      { label: "Scores well on iris", code: py`X, y = load_iris(return_X_y=True)
s = cross_val_score(make_model(), X, y, cv=5).mean()
assert s > 0.9, f"Accuracy {s:.2f}; expected above 0.9"` },
    ],
    hints: ["`Pipeline([(\"scale\", StandardScaler()), (\"model\", LogisticRegression(max_iter=1000))])`.", "Inside cross_val_score, the pipeline re-fits the scaler on each training fold, so the test fold never leaks into it."],
  },
];
