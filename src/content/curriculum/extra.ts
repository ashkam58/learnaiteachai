import type { Lesson } from "./types";

/**
 * More topics from the reference books, slotted into the modules after an existing lesson.
 * Same rules: original explanations, chapter references, tested code, quizzes, a playground each.
 */
export const EXTRA_LESSONS: { module: string; after: string; lesson: Lesson }[] = [
  {
    module: "algorithms-and-data-structures",
    after: "recursion",
    lesson: {
      slug: "dynamic-programming",
      title: "Dynamic programming",
      minutes: 25,
      summary: "Solve big problems by filling a table of small answers: longest common subsequence, coin change and memoised Fibonacci.",
      why: "Spell-checkers, DNA matching, diff tools and route planners all use dynamic programming to avoid recomputing the same sub-answers.",
      ideas: [
        { h: "Overlapping subproblems", p: "If a recursive solution asks the same question many times, store each answer once and look it up afterwards." },
        { h: "Optimal substructure", p: "The best answer to the whole problem is built from best answers to smaller pieces, like the LCS of two words from the LCS of their prefixes." },
        { h: "Fill a table", p: "Bottom-up DP fills a grid in an order where every cell's inputs are already known. Each cell is O(1), so an m × n table costs O(m·n)." },
        { h: "Trace back", p: "Once the table is full, walk back from the last cell to recover the actual answer, not just its size." },
      ],
      code: {
        title: "Longest common subsequence",
        src: `def lcs(a, b):
    table = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                table[i][j] = table[i - 1][j - 1] + 1
            else:
                table[i][j] = max(table[i - 1][j], table[i][j - 1])
    return table[len(a)][len(b)]

print(lcs("ROBOT", "RABBIT"))
print(lcs("python", "typhoon"))`,
        output: `3
4`,
      },
      mistakes: [
        "Off-by-one errors: the table is one row and one column bigger than the strings.",
        "Filling cells in an order where their inputs aren't ready yet.",
        "Confusing a subsequence (letters in order, gaps allowed) with a substring (no gaps).",
      ],
      tryIt: "Change lcs() to also return the subsequence itself by tracing back from the last cell.",
      refs: [
        { book: "goodrich-dsa", where: "Ch. 13 Text Processing: Dynamic Programming, Text Sequence Alignment" },
        { book: "miller-pythonds", where: "Ch. 4 Recursion: Dynamic Programming" },
      ],
      quiz: [
        { q: "What is the length of the longest common subsequence of \"ABC\" and \"AC\"?", answer: 2, why: "\"AC\" appears in both, in order." },
        { q: "Dynamic programming helps most when a problem has…", options: ["overlapping subproblems", "no repeated work", "random inputs", "only one step"], why: "It stores each sub-answer once instead of recomputing it." },
        { q: "Coins worth 1, 3 and 4. What is the fewest number of coins that make 6?", answer: 2, why: "3 + 3 = 6. Greedy (4 + 1 + 1) uses 3 coins: DP finds the true minimum." },
        { q: "Filling an LCS table for words of length m and n takes…", options: ["O(m·n) time", "O(m + n) time", "O(2^n) time", "O(1) time"], why: "There are (m + 1)(n + 1) cells, each computed in constant time." },
        { q: "Which is a subsequence of \"PYTHON\"?", options: ["PTON", "TYPO", "NOHT", "PYY"], why: "P, T, O, N appear in that order (gaps allowed)." },
      ],
    },
  },
  {
    module: "algorithms-and-data-structures",
    after: "graphs-bfs-dfs",
    lesson: {
      slug: "shortest-paths",
      title: "Shortest paths with Dijkstra's algorithm",
      minutes: 25,
      summary: "Find the cheapest route through a weighted graph with a priority queue, and see why BFS isn't enough when roads have different lengths.",
      why: "Maps, network routing and game AI all need the cheapest path, not just the one with the fewest stops.",
      ideas: [
        { h: "Weighted edges", p: "Each edge has a cost (distance, time, price). The shortest path minimises the total cost, which may use more edges." },
        { h: "Always expand the closest", p: "Dijkstra keeps a priority queue of tentative distances and always finalises the nearest unfinished node." },
        { h: "Relaxation", p: "From the current node, check each neighbour: if going through here is cheaper, update its distance and push it on the queue." },
        { h: "Limits", p: "Dijkstra needs non-negative weights. With a binary heap it runs in O((V + E) log V)." },
      ],
      code: {
        title: "Cheapest routes from A",
        src: `import heapq

roads = {
    "A": {"B": 4, "C": 2},
    "B": {"A": 4, "C": 1, "D": 5},
    "C": {"A": 2, "B": 1, "D": 8, "E": 10},
    "D": {"B": 5, "C": 8, "E": 2},
    "E": {"C": 10, "D": 2},
}

def dijkstra(graph, start):
    dist = {start: 0}
    queue = [(0, start)]
    while queue:
        d, node = heapq.heappop(queue)
        if d > dist[node]:
            continue
        for nxt, w in graph[node].items():
            if d + w < dist.get(nxt, float("inf")):
                dist[nxt] = d + w
                heapq.heappush(queue, (d + w, nxt))
    return dist

print(dijkstra(roads, "A"))`,
        output: "{'A': 0, 'B': 3, 'C': 2, 'D': 8, 'E': 10}",
      },
      mistakes: [
        "Using BFS (fewest edges) when edges have different weights.",
        "Forgetting to skip stale queue entries (the d > dist[node] check).",
        "Running Dijkstra on graphs with negative weights (use Bellman–Ford).",
      ],
      tryIt: "Store each node's previous node so you can print the actual route from A to E.",
      refs: [
        { book: "goodrich-dsa", where: "Ch. 14 Graph Algorithms: Shortest Paths (Dijkstra)" },
        { book: "goodrich-dsa", where: "Ch. 9 Priority Queues" },
      ],
      quiz: [
        { q: "In the roads graph above, what is the shortest distance from A to B?", answer: 3, why: "A → C (2) → B (1) = 3, cheaper than the direct road of 4." },
        { q: "Dijkstra's algorithm always expands next…", options: ["the unfinished node with the smallest known distance", "the node with the most edges", "the most recently added node", "a random node"], why: "That greedy choice is what makes its distances final." },
        { q: "Which data structure makes Dijkstra fast?", options: ["A priority queue (heap)", "A stack", "A plain list scanned each time", "A set"], why: "The heap gives the smallest distance in O(log n)." },
        { q: "A path uses edges of cost 2, 1, 5 and 2. What is its total cost?", answer: 10, why: "2 + 1 + 5 + 2 = 10." },
        { q: "Dijkstra can give wrong answers when…", options: ["some edge weights are negative", "the graph has cycles", "weights are decimals", "the graph is undirected"], why: "A negative edge can make an already-finalised node cheaper later." },
      ],
    },
  },
  {
    module: "data-analysis-python",
    after: "matrices-and-broadcasting",
    lesson: {
      slug: "reshape-and-stack",
      title: "Reshaping, flattening and stacking arrays",
      minutes: 15,
      summary: "Change an array's shape without changing its data, add dimensions, flatten, transpose, and join arrays together.",
      why: "Images, batches of data and model inputs all need specific shapes. Reshaping correctly is a daily task in ML code.",
      ideas: [
        { h: "Same data, new shape", p: "reshape(3, 4) reads the 12 values row by row into 3 rows of 4. The total size must stay the same." },
        { h: "Flatten and transpose", p: "ravel() gives back one long row; .T swaps rows and columns, so (3, 4) becomes (4, 3)." },
        { h: "Adding a dimension", p: "a[:, np.newaxis] turns 12 values into a (12, 1) column, often needed for scikit-learn's X." },
        { h: "Joining arrays", p: "np.concatenate joins along an existing axis; vstack and hstack stack rows or columns." },
      ],
      code: {
        title: "One array, many shapes",
        src: `import numpy as np

a = np.arange(12)
grid = a.reshape(3, 4)
print(grid.shape, grid[1])
print(grid.T.shape, grid.ravel()[:5])
col = a[:, np.newaxis]
print(col.shape)
both = np.concatenate([grid, grid * 10], axis=0)
print(both.shape, np.vstack([a[:3], a[3:6]]).tolist())`,
        output: `(3, 4) [4 5 6 7]
(4, 3) [0 1 2 3 4]
(12, 1)
(6, 4) [[0, 1, 2], [3, 4, 5]]`,
      },
      mistakes: [
        "Reshaping to a size that doesn't match (12 values can't become 5 × 3).",
        "Mixing up (n,) and (n, 1): scikit-learn wants a 2-D X.",
        "Concatenating along the wrong axis and getting a long thin array.",
      ],
      tryIt: "Reshape np.arange(24) into (2, 3, 4) and print the shape after each of .T, .ravel() and [:, np.newaxis].",
      refs: [{ book: "klein-data-analysis", where: "Numpy Arrays: Concatenating, Flattening and Adding Dimensions" }],
      quiz: [
        { q: "np.arange(12).reshape(3, -1) has how many columns?", answer: 4, why: "-1 means 'work it out': 12 ÷ 3 = 4." },
        { q: "What is the shape of a (3, 4) array after .T?", options: ["(4, 3)", "(3, 4)", "(12,)", "(1, 12)"], why: "Transpose swaps the axes." },
        { q: "Which reshape of 12 values is impossible?", options: ["(5, 3)", "(2, 6)", "(4, 3)", "(2, 2, 3)"], why: "5 × 3 = 15, not 12." },
        { q: "a has shape (12,). What shape is a[:, np.newaxis]?", options: ["(12, 1)", "(1, 12)", "(12,)", "(12, 12)"], why: "newaxis adds a new dimension of size 1 in that position." },
        { q: "Stacking two (3, 4) arrays with axis=0 gives shape…", options: ["(6, 4)", "(3, 8)", "(3, 4)", "(12, 2)"], why: "axis=0 stacks rows: 3 + 3 = 6 rows." },
      ],
    },
  },
  {
    module: "data-analysis-python",
    after: "pandas-dataframes",
    lesson: {
      slug: "reading-writing-data",
      title: "Reading and writing data files",
      minutes: 15,
      summary: "Load CSV files into pandas with the right separator and types, check what you got, and save results back to disk.",
      why: "Real projects start with a file someone exported. Reading it correctly (and noticing when you didn't) saves hours.",
      ideas: [
        { h: "read_csv does a lot", p: "It splits columns, uses the first row as headers and guesses a type for each column (int64, float64, object for text)." },
        { h: "Check the separator", p: "European files often use semicolons; tab-separated files need sep=\"\\t\". The wrong separator gives one giant column." },
        { h: "Check dtypes", p: "A number column read as text (object) usually means a stray symbol, a comma decimal or a missing-value marker." },
        { h: "Saving", p: "to_csv(index=False) writes the table without pandas' row numbers; JSON, Excel and Parquet writers exist too." },
      ],
      code: {
        title: "From text to table and back",
        src: `import io
import pandas as pd

csv_text = """city,month,sales
Pune,Jan,120
Leeds,Jan,95
Austin,Jan,150
"""
df = pd.read_csv(io.StringIO(csv_text))
print(df.dtypes["sales"], df["sales"].sum())
df["sales_k"] = df["sales"] / 1000
print(df.to_csv(index=False).splitlines()[1])`,
        output: `int64 365
Pune,Jan,120,0.12`,
      },
      mistakes: [
        "Not checking df.dtypes after loading.",
        "Saving with the index and then reading it back as an extra 'Unnamed: 0' column.",
        "Using the default comma separator on a semicolon file.",
      ],
      tryIt: "Write a semicolon-separated version of the data and read it with sep=\";\". Then try without it and see what breaks.",
      refs: [
        { book: "klein-data-analysis", where: "Reading and Writing Data Files; Pandas: Reading and Writing Data" },
      ],
      quiz: [
        { q: "A file uses semicolons between columns. Which call reads it correctly?", options: ["pd.read_csv(path, sep=\";\")", "pd.read_csv(path)", "pd.read_json(path)", "pd.read_csv(path, header=None)"], why: "Tell pandas the separator." },
        { q: "A price column loads with dtype object. The most likely reason is…", options: ["some values contain text or symbols like \"£\"", "the numbers are too big", "pandas can't store decimals", "the file is too long"], why: "One non-numeric value makes the whole column text." },
        { q: "Why use index=False when saving?", options: ["To avoid writing pandas' row numbers as an extra column", "To make the file smaller only", "Because it sorts the rows", "It is required for CSV"], why: "Otherwise you get an 'Unnamed: 0' column when you read it back." },
        { q: "A CSV has 1 header line and 250 data lines. How many rows does df have?", answer: 250, why: "The header becomes the column names, not a row." },
      ],
    },
  },
  {
    module: "data-preparation",
    after: "feature-selection",
    lesson: {
      slug: "discretization",
      title: "Turning numbers into categories (discretisation)",
      minutes: 15,
      summary: "Cut a numeric feature into bins with equal widths or equal counts, and know when each strategy helps.",
      why: "Bins can tame skewed data, reduce noise and let simple models learn step-shaped effects, like risk jumping at certain ages.",
      ideas: [
        { h: "Uniform bins", p: "Equal widths between min and max. Simple, but skewed data crowds most points into one bin." },
        { h: "Quantile bins", p: "Equal numbers of points per bin, so edges follow the data. Great for skewed features." },
        { h: "k-means bins", p: "Edges sit between natural clusters of values." },
        { h: "Fit on training data", p: "Bin edges are learned statistics, so compute them on the training set and reuse them." },
      ],
      code: {
        title: "Uniform vs quantile edges",
        src: `import numpy as np

ages = np.array([18, 21, 22, 25, 29, 33, 41, 52, 67, 80])
uniform = np.linspace(ages.min(), ages.max(), 4)
quantile = np.quantile(ages, [0, 1/3, 2/3, 1])
print(uniform.round(1))
print(quantile.round(1))
print(np.digitize(ages, uniform[1:-1]))
print(np.digitize(ages, quantile[1:-1]))`,
        output: `[18.  38.7 59.3 80. ]
[18. 25. 41. 80.]
[0 0 0 0 0 0 1 1 2 2]
[0 0 0 1 1 1 2 2 2 2]`,
      },
      mistakes: [
        "Using uniform bins on heavily skewed data and leaving bins empty.",
        "Too many bins for the amount of data (each bin needs enough examples).",
        "Computing bin edges on the full dataset before splitting.",
      ],
      tryIt: "Use sklearn's KBinsDiscretizer with strategy=\"uniform\", \"quantile\" and \"kmeans\" on a skewed feature and count the points per bin.",
      refs: [
        { book: "brownlee-data-prep", where: "Part V: Transform Numerical to Categorical Data" },
        { book: "zheng-feature-eng", where: "Ch. 2 Quantization or Binning" },
      ],
      quiz: [
        { q: "Values range from 0 to 100. With 4 uniform bins, how wide is each bin?", answer: 25, why: "100 ÷ 4 = 25." },
        { q: "Which strategy puts about the same number of points in every bin?", options: ["quantile", "uniform", "k-means", "one-hot"], why: "Quantile edges are placed at percentiles of the data." },
        { q: "Income is very right-skewed. With uniform bins, most people end up…", options: ["in the first bin", "spread evenly", "in the last bin", "in no bin"], why: "A few huge incomes stretch the range, so the low bins hold almost everyone." },
        { q: "1,000 rows split into 5 quantile bins hold about how many rows each?", answer: 200, why: "Equal counts: 1,000 ÷ 5." },
      ],
    },
  },
  {
    module: "machine-learning-scikit-learn",
    after: "trees-and-ensembles",
    lesson: {
      slug: "regression-trees",
      title: "Regression trees",
      minutes: 15,
      summary: "Decision trees can predict numbers too: they split the data into regions and predict the average of each region.",
      why: "Regression trees are the building block of random forests and gradient boosting for prices, demand and other numeric targets.",
      ideas: [
        { h: "Split to reduce error", p: "Each split chooses the threshold that most reduces the squared error of the two sides." },
        { h: "Predict the average", p: "A leaf predicts the mean of the training targets that landed in it, so the prediction is a step function." },
        { h: "Depth controls detail", p: "Deeper trees make finer steps and fit training data better, until they start fitting the noise." },
      ],
      code: {
        title: "Steps that follow the data",
        src: `import numpy as np
from sklearn.tree import DecisionTreeRegressor

X = np.arange(10).reshape(-1, 1)
y = np.array([1.0, 1.2, 0.9, 1.1, 5.0, 5.2, 4.8, 9.0, 9.1, 8.9])
for depth in (1, 2):
    tree = DecisionTreeRegressor(max_depth=depth).fit(X, y)
    print(depth, tree.predict([[2], [5], [8]]).round(2))`,
        output: `1 [1.05 7.   7.  ]
2 [1. 5. 9.]`,
      },
      mistakes: [
        "Expecting a tree to extrapolate: beyond the training range it repeats the last leaf's value.",
        "Growing a regression tree without max_depth or min_samples_leaf.",
        "Using accuracy to judge a regression model (use MAE, RMSE or R²).",
      ],
      tryIt: "Plot the predictions of depth 1, 2 and 5 trees on a fine grid of x values and watch the steps appear.",
      refs: [
        { book: "klein-python-ml", where: "Regression Trees: the maths behind them, from scratch, and in sklearn" },
        { book: "muller-intro-ml", where: "Ch. 2 Decision Trees (regression)" },
      ],
      quiz: [
        { q: "A leaf holds training targets 4, 6 and 8. What does it predict?", answer: 6, why: "The mean: (4 + 6 + 8) ÷ 3 = 6." },
        { q: "A regression tree's prediction curve looks like…", options: ["a staircase of flat steps", "a smooth curve", "a straight line", "random noise"], why: "Each region predicts one constant value." },
        { q: "Trained on x from 0 to 10, what does a tree predict at x = 50?", options: ["The value of the last leaf (it can't extrapolate)", "A larger value that continues the trend", "Zero", "An error"], why: "x = 50 falls into the right-most region." },
        { q: "Which metric fits a regression tree?", options: ["Mean squared error", "Accuracy", "Precision", "Recall"], why: "The target is a number, so measure distance from the truth." },
      ],
    },
  },
  {
    module: "machine-learning-scikit-learn",
    after: "regression-trees",
    lesson: {
      slug: "support-vector-machines",
      title: "Support vector machines and kernels",
      minutes: 20,
      summary: "Find the separating line with the widest margin, and use the kernel trick to separate data that no straight line can.",
      why: "SVMs are strong on small and medium datasets, and the margin idea explains why some models generalise better than others.",
      ideas: [
        { h: "Maximum margin", p: "Among all lines that separate the classes, an SVM picks the one with the widest empty band around it." },
        { h: "Support vectors", p: "Only the points touching the margin define the line. Move any other point and nothing changes." },
        { h: "Soft margins: C", p: "C trades margin width for mistakes: small C allows more errors and a wider margin; large C fits training data tightly." },
        { h: "The kernel trick", p: "Kernels like RBF compare points by similarity, letting the SVM draw curved boundaries, like separating a ring from its centre." },
      ],
      code: {
        title: "Straight line vs kernel on rings",
        src: `from sklearn.datasets import make_circles
from sklearn.model_selection import cross_val_score
from sklearn.svm import SVC

X, y = make_circles(n_samples=300, factor=0.4, noise=0.08, random_state=0)
for kernel in ("linear", "rbf"):
    print(kernel, round(cross_val_score(SVC(kernel=kernel), X, y, cv=5).mean(), 2))`,
        output: `linear 0.56
rbf 1.0`,
      },
      mistakes: [
        "Forgetting to scale features: SVMs are distance-based.",
        "Using an RBF kernel with default gamma on wildly scaled data.",
        "Training kernel SVMs on millions of rows (they get slow; use linear models instead).",
      ],
      tryIt: "Grid-search C and gamma for the RBF SVM on the rings and plot the decision boundary for small and large gamma.",
      refs: [{ book: "muller-intro-ml", where: "Ch. 2 Kernelized Support Vector Machines" }],
      quiz: [
        { q: "An SVM chooses the separating line that…", options: ["has the widest margin to the nearest points", "passes through the most points", "is horizontal", "minimises the number of features"], why: "A wide margin tends to generalise better." },
        { q: "Which points define the SVM's line?", options: ["The support vectors closest to the margin", "All points equally", "The points farthest away", "Only the outliers"], why: "Other points can move without changing the line." },
        { q: "A small C means…", options: ["a wider margin that tolerates some mistakes", "no mistakes allowed", "a curved boundary", "more features"], why: "C is the penalty for errors: small C, softer margin." },
        { q: "Data forms a ring around a central blob. Which kernel helps?", options: ["RBF", "linear", "none: it can't be separated", "polynomial degree 1"], why: "RBF can draw a circular boundary." },
      ],
    },
  },
  {
    module: "machine-learning-scikit-learn",
    after: "neural-networks",
    lesson: {
      slug: "training-neural-networks",
      title: "Training a neural network from scratch",
      minutes: 25,
      summary: "Backpropagation and gradient descent, written out in NumPy: watch a tiny network learn XOR, the problem a single neuron can't solve.",
      why: "Every deep-learning library automates exactly this loop. Seeing it once in plain NumPy makes PyTorch and TensorFlow far less mysterious.",
      ideas: [
        { h: "Why one neuron isn't enough", p: "XOR (one input on, not both) can't be split by one straight line. A hidden layer bends the boundary." },
        { h: "Forward pass", p: "Inputs → hidden layer (weights, bias, activation) → output probability." },
        { h: "Backward pass", p: "The chain rule carries the error from the output back through each layer, giving a gradient for every weight." },
        { h: "Learning rate and epochs", p: "Each epoch nudges weights against their gradients. Too large a learning rate jumps around; too small takes forever." },
      ],
      code: {
        title: "XOR learned in NumPy",
        src: `import numpy as np

rng = np.random.default_rng(1)
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
y = np.array([[0], [1], [1], [0]])
W1, b1 = rng.normal(size=(2, 4)), np.zeros(4)
W2, b2 = rng.normal(size=(4, 1)), np.zeros(1)
sigmoid = lambda z: 1 / (1 + np.exp(-z))

for epoch in range(5000):
    h = np.tanh(X @ W1 + b1)                 # forward
    out = sigmoid(h @ W2 + b2)
    d_out = out - y                          # backward
    d_h = (d_out @ W2.T) * (1 - h ** 2)
    W2 -= 0.1 * h.T @ d_out
    b2 -= 0.1 * d_out.sum(axis=0)
    W1 -= 0.1 * X.T @ d_h
    b1 -= 0.1 * d_h.sum(axis=0)

print((out > 0.5).astype(int).ravel())`,
        output: "[0 1 1 0]",
      },
      mistakes: [
        "Initialising all weights to zero: every hidden neuron then learns the same thing.",
        "A learning rate so large that the loss explodes to NaN.",
        "Forgetting the activation's derivative in the backward pass.",
      ],
      tryIt: "Record the loss every 500 epochs and plot it. Then try learning rates of 0.01 and 2 and compare.",
      lab: "build-a-neuron",
      refs: [
        { book: "klein-python-ml", where: "Backpropagation in Neural Networks; Training a Neural Network with Python; Networks with multiple hidden layers and epochs" },
      ],
      quiz: [
        { q: "Why can't a single neuron learn XOR?", options: ["No single straight line separates its classes", "It has too many inputs", "XOR needs negative numbers", "Neurons can't output 0"], why: "The 1s sit on opposite corners, so one line can't split them." },
        { q: "In which pass are the weight gradients computed?", options: ["The backward pass", "The forward pass", "The test pass", "The data split"], why: "Backpropagation runs the chain rule from the output back." },
        { q: "What is the derivative of tanh(z) when tanh(z) = 0.6?", answer: 0.64, tolerance: 0.005, why: "d/dz tanh(z) = 1 − tanh(z)² = 1 − 0.36 = 0.64." },
        { q: "Training loss suddenly becomes NaN. The most likely cause is…", options: ["the learning rate is too high", "too few epochs", "the data is sorted", "too many test rows"], why: "Huge steps overflow the numbers." },
        { q: "4 training examples, full-batch training for 5,000 epochs: how many weight updates?", answer: 5000, why: "One update per epoch when the whole batch is used at once." },
      ],
    },
  },
];
