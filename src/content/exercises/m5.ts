import { py, type Exercise } from "./types";

export const M5: Exercise[] = [
  {
    lesson: "numeric-features",
    title: "Make better numbers",
    task: "Finish `add_features(df)`: add a `\"bmi\"` column (weight in kg ÷ height in metres²) and a `\"log_income\"` column (`np.log1p` of income, which tames huge values). Return the new DataFrame.",
    starter: py`
import numpy as np
import pandas as pd

def add_features(df):
    df = df.copy()
    df["bmi"] = df["weight_kg"] / df["height_cm"]
    return df

people = pd.DataFrame({"height_cm": [150, 180], "weight_kg": [45, 81], "income": [0, 99999]})
print(add_features(people))
`,
    solution: py`
import numpy as np
import pandas as pd

def add_features(df):
    df = df.copy()
    metres = df["height_cm"] / 100
    df["bmi"] = df["weight_kg"] / metres ** 2
    df["log_income"] = np.log1p(df["income"])
    return df

people = pd.DataFrame({"height_cm": [150, 180], "weight_kg": [45, 81], "income": [0, 99999]})
print(add_features(people))
`,
    checks: [
      { label: "BMI uses metres squared", code: py`d = add_features(pd.DataFrame({"height_cm": [150, 200], "weight_kg": [45, 100], "income": [0, 0]}))
_close(list(d["bmi"]), [20.0, 25.0], "bmi")` },
      { label: "log_income uses log1p", code: py`d = add_features(pd.DataFrame({"height_cm": [100], "weight_kg": [10], "income": [np.e - 1]}))
assert "log_income" in d.columns, "Add a column called log_income"
_close(float(d["log_income"].iloc[0]), 1.0, "log1p(e − 1)")` },
    ],
    hints: ["Convert height to metres first: `df[\"height_cm\"] / 100`, then square it with `** 2`.", "`np.log1p(x)` is log(1 + x), so an income of 0 gives 0 instead of minus infinity."],
  },
  {
    lesson: "bag-of-words",
    title: "Bag of words",
    task: "Finish `bag_of_words(docs)`: return `(vocab, counts)` where vocab is every lowercase word sorted A→Z, and counts has one row per document with how often each vocab word appears.",
    starter: py`
def bag_of_words(docs):
    vocab = sorted({w for d in docs for w in d.lower().split()})
    counts = [[1 if w in d.lower().split() else 0 for w in vocab] for d in docs]
    return vocab, counts

print(bag_of_words(["the cat sat", "the cat saw the dog"]))
`,
    solution: py`
def bag_of_words(docs):
    vocab = sorted({w for d in docs for w in d.lower().split()})
    counts = []
    for d in docs:
        words = d.lower().split()
        counts.append([words.count(w) for w in vocab])
    return vocab, counts

print(bag_of_words(["the cat sat", "the cat saw the dog"]))
`,
    checks: [
      { label: "Vocabulary is sorted", code: py`_eq(bag_of_words(["b a", "c a"])[0], ["a", "b", "c"], "vocab")` },
      { label: "Counts repeats, not just yes/no", code: py`_eq(bag_of_words(["the cat sat", "the cat saw the dog"])[1], [[1, 0, 1, 0, 1], [1, 1, 0, 1, 2]], "counts")` },
      { label: "Capitals don't make new words", code: py`v, c = bag_of_words(["Dog dog DOG"])
_eq((v, c), (["dog"], [[3]]), "bag_of_words(['Dog dog DOG'])")` },
    ],
    hints: ["`words.count(w)` counts how many times w appears in a list of words.", "Lower-case before splitting, for the vocab AND for each document."],
  },
  {
    lesson: "tf-idf",
    title: "TF-IDF by hand",
    task: "Finish `tfidf(counts)`. `counts` is a docs × words array of raw counts. Use idf = ln((1 + N) / (1 + df)) + 1, where N is the number of documents and df is how many documents contain the word. Multiply counts by idf, then scale each row to length 1.",
    starter: py`
import numpy as np

def tfidf(counts):
    counts = np.asarray(counts, dtype=float)
    norms = np.linalg.norm(counts, axis=1, keepdims=True)
    return counts / norms        # no idf yet: common words count as much as rare ones

C = np.array([[3, 0, 1], [2, 0, 0], [3, 0, 0], [4, 0, 0], [3, 2, 0], [3, 0, 2]])
print(tfidf(C).round(3))
`,
    solution: py`
import numpy as np

def tfidf(counts):
    counts = np.asarray(counts, dtype=float)
    n_docs = counts.shape[0]
    df = (counts > 0).sum(axis=0)
    idf = np.log((1 + n_docs) / (1 + df)) + 1
    weighted = counts * idf
    norms = np.linalg.norm(weighted, axis=1, keepdims=True)
    return weighted / norms

C = np.array([[3, 0, 1], [2, 0, 0], [3, 0, 0], [4, 0, 0], [3, 2, 0], [3, 0, 2]])
print(tfidf(C).round(3))
`,
    checks: [
      { label: "Matches scikit-learn's TfidfTransformer", code: py`C = np.array([[3, 0, 1], [2, 0, 0], [3, 0, 0], [4, 0, 0], [3, 2, 0], [3, 0, 2]])
R = tfidf(C)
_close(R[0], np.array([0.85151335, 0.0, 0.52433293]), "row 0", tol=1e-6)
_close(R[4], np.array([0.55422893, 0.83236428, 0.0]), "row 4", tol=1e-6)` },
      { label: "Every row has length 1", code: py`R = tfidf(np.array([[1, 2, 0, 5], [0, 1, 1, 0], [7, 0, 0, 1]]))
_close(np.linalg.norm(R, axis=1), np.ones(3), "row lengths")` },
    ],
    hints: ["`df = (counts > 0).sum(axis=0)` counts, for each word, the documents that contain it.", "Multiply `counts * idf` (broadcasting), then divide each row by its own length: `np.linalg.norm(..., axis=1, keepdims=True)`."],
  },
  {
    lesson: "categorical-at-scale",
    title: "The hashing trick",
    task: "Python's `hash()` changes every run, so it can't build features. Finish `bucket(word, n)` using `hashlib.md5` to give a word a bucket from 0 to n−1 that is the SAME on every computer, then `hash_counts(words, n)` to count words per bucket.",
    starter: py`
import hashlib

def bucket(word, n):
    return hash(word) % n          # different every run!

def hash_counts(words, n):
    counts = [0] * n
    return counts

print(bucket("mango", 8), hash_counts(["a", "b", "a"], 4))
`,
    solution: py`
import hashlib

def bucket(word, n):
    digest = hashlib.md5(word.encode("utf-8")).hexdigest()
    return int(digest, 16) % n

def hash_counts(words, n):
    counts = [0] * n
    for w in words:
        counts[bucket(w, n)] += 1
    return counts

print(bucket("mango", 8), hash_counts(["a", "b", "a"], 4))
`,
    checks: [
      { label: "Same bucket on every computer", code: py`_eq(bucket("mango", 8), 0, 'bucket("mango", 8)')
_eq(bucket("India", 1000), 99, 'bucket("India", 1000)')` },
      { label: "Counts add up per bucket", code: py`r = hash_counts(["apple", "kiwi", "apple", "fig"], 16)
_eq(sum(r), 4, "total count")
_eq(r[bucket("apple", 16)] >= 2, True, "apple's bucket holds at least 2")` },
    ],
    hints: ["`hashlib.md5(word.encode(\"utf-8\")).hexdigest()` gives the same hex text everywhere.", "Turn hex into a number with `int(digest, 16)`, then `% n`."],
  },
  {
    lesson: "kmeans-features",
    title: "Cluster distances as features",
    task: "k-means featurization: finish `distance_features(points, centers)` to return an array with one row per point and one column per center, holding the Euclidean distance from that point to that center.",
    starter: py`
import numpy as np

def distance_features(points, centers):
    points = np.asarray(points, dtype=float)
    centers = np.asarray(centers, dtype=float)
    return np.zeros((len(points), len(centers)))

print(distance_features([[0, 0], [3, 4]], [[0, 0], [3, 0]]))
`,
    solution: py`
import numpy as np

def distance_features(points, centers):
    points = np.asarray(points, dtype=float)
    centers = np.asarray(centers, dtype=float)
    diff = points[:, None, :] - centers[None, :, :]
    return np.sqrt((diff ** 2).sum(axis=2))

print(distance_features([[0, 0], [3, 4]], [[0, 0], [3, 0]]))
`,
    checks: [
      { label: "3-4-5 triangle", code: py`_close(distance_features([[0, 0], [3, 4]], [[0, 0], [3, 0]]), np.array([[0, 3], [5, 4]]), "distances")` },
      { label: "Shape is points × centers", code: py`_eq(distance_features(np.zeros((7, 3)), np.ones((4, 3))).shape, (7, 4), "shape")` },
    ],
    hints: ["Loop version: for each point, for each center, `np.linalg.norm(p - c)`.", "No-loop version: `points[:, None, :] - centers[None, :, :]` makes every pair at once."],
  },
  {
    lesson: "image-features",
    title: "Edge detector",
    task: "Finish `convolve(img, kernel)`: slide the 3×3 kernel over every 3×3 patch of the image (no padding) and write the sum of patch × kernel. An 8×8 image gives a 6×6 result.",
    starter: py`
import numpy as np

def convolve(img, kernel):
    img = np.asarray(img, dtype=float)
    h, w = img.shape
    out = np.zeros((h - 2, w - 2))
    # TODO: fill out[r, c] for every patch
    return out

img = np.zeros((5, 5)); img[:, 2:] = 1          # dark left, bright right
vertical = np.array([[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]])
print(convolve(img, vertical))
`,
    solution: py`
import numpy as np

def convolve(img, kernel):
    img = np.asarray(img, dtype=float)
    h, w = img.shape
    out = np.zeros((h - 2, w - 2))
    for r in range(h - 2):
        for c in range(w - 2):
            out[r, c] = (img[r:r + 3, c:c + 3] * kernel).sum()
    return out

img = np.zeros((5, 5)); img[:, 2:] = 1          # dark left, bright right
vertical = np.array([[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]])
print(convolve(img, vertical))
`,
    checks: [
      { label: "Lights up on a vertical edge", code: py`img = np.zeros((5, 5)); img[:, 2:] = 1
k = np.array([[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]])
_close(convolve(img, k), np.array([[3, 3, 0]] * 3), "convolve(edge image, vertical)")` },
      { label: "8×8 gives 6×6", code: py`_eq(convolve(np.ones((8, 8)), np.ones((3, 3))).shape, (6, 6), "shape")` },
      { label: "Flat image → zero edges", code: py`k = np.array([[1, 1, 1], [0, 0, 0], [-1, -1, -1]])
_close(convolve(np.full((4, 6), 7.0), k), np.zeros((2, 4)), "convolve(flat, horizontal)")` },
    ],
    hints: ["The patch at row r, column c is `img[r:r + 3, c:c + 3]`.", "Multiply it by the kernel element by element and `.sum()`."],
  },
];
