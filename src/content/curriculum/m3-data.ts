import type { Module } from "./types";

export const m3: Module = {
  slug: "data-analysis-python",
  n: 3,
  title: "Data Analysis with NumPy, pandas and Matplotlib",
  short: "Arrays, vectorised maths, probability, DataFrames and charts.",
  description:
    "The data toolkit behind every machine-learning project: NumPy arrays and matrix maths, randomness and probability, pandas DataFrames, groupby and missing values, and clear charts with Matplotlib.",
  seoTitle: "NumPy, pandas and Matplotlib tutorial: learn data analysis in Python with quizzes",
  ages: "14+ and adults",
  weeks: 3,
  accent: "mint",
  books: ["klein-data-analysis"],
  outcomes: [
    "Replace slow loops with vectorised NumPy code",
    "Use matrix multiplication the way neural networks do",
    "Load, filter, group and clean tables with pandas",
    "Choose and draw the right chart for a question",
  ],
  project: { title: "City weather report", brief: "Load a year of daily weather for three cities, clean missing days, compute monthly averages with groupby, and publish a one-page chart report." },
  lessons: [
    {
      slug: "numpy-arrays",
      title: "NumPy arrays and vectorisation",
      minutes: 20,
      summary: "Create arrays, read their shape and dtype, compute along axes, and filter with boolean masks, all without Python loops.",
      why: "Every ML library stores data as arrays. Vectorised NumPy is often 10 to 100 times faster than looping in Python.",
      ideas: [
        { h: "One type, many dimensions", p: "An ndarray holds values of a single dtype in a grid. shape tells you its size along each axis, e.g. (2, 3) is 2 rows by 3 columns." },
        { h: "Operations apply element-wise", p: "temps * 9 / 5 + 32 converts every value at once. This is vectorisation." },
        { h: "Axes", p: "axis=0 works down the rows (one result per column); axis=1 works across columns (one result per row)." },
        { h: "Boolean masks", p: "temps > 24 makes an array of True/False; temps[temps > 24] keeps only the matching values." },
      ],
      code: {
        title: "Two cities, three days",
        src: `import numpy as np

temps = np.array([[21.5, 23.0, 19.8],
                  [25.1, 26.4, 24.0]])    # 2 cities x 3 days
print(temps.shape, temps.dtype)
print(temps.mean(axis=1).round(2))       # average per city
print(temps[temps > 24])                 # boolean mask
print((temps * 9 / 5 + 32).round(1)[0])  # whole array at once`,
        output: `(2, 3) float64
[21.43 25.17]
[25.1 26.4]
[70.7 73.4 67.6]`,
      },
      mistakes: [
        "Looping over array elements in Python instead of using vectorised operations.",
        "Mixing up axis=0 and axis=1.",
        "Using and / or with arrays: use & and | with brackets, e.g. (a > 1) & (a < 5).",
      ],
      tryIt: "Make a 5×5 array of the numbers 0–24 with np.arange and reshape, then select the middle 3×3 block.",
      lab: "how-computers-see",
      refs: [
        { book: "klein-data-analysis", where: "Numpy Tutorial: Creating Arrays; Numerical Operations; Boolean Indexing" },
      ],
      quiz: [
        { q: "What is np.zeros((3, 4)).size?", answer: 12, why: "size counts all elements: 3 × 4." },
        { q: "a = np.array([1, 2, 3]). What is a * 2?", options: ["array([2, 4, 6])", "[1, 2, 3, 1, 2, 3]", "array([1, 2, 3, 1, 2, 3])", "An error"], why: "Arithmetic on arrays is element-wise (unlike lists, where * repeats)." },
        { q: "An array has shape (4, 5). What is the shape of arr.mean(axis=0)?", options: ["(5,)", "(4,)", "(4, 5)", "()"], why: "axis=0 collapses the rows, leaving one value per column." },
        { q: "How many numbers are in np.arange(10)[np.arange(10) % 3 == 0]?", answer: 4, why: "0, 3, 6 and 9." },
        { q: "Why is NumPy faster than a Python loop?", options: ["It runs optimised compiled code over whole arrays", "It uses fewer decimal places", "It skips some elements", "It runs on the GPU automatically"], why: "Vectorised operations avoid the per-item overhead of the Python interpreter." },
      ],
    },
    {
      slug: "matrices-and-broadcasting",
      title: "Matrix multiplication and broadcasting",
      minutes: 20,
      summary: "Dot products, the @ operator, shape rules, and how NumPy stretches arrays to match (broadcasting).",
      why: "A neural-network layer is a matrix multiplication plus a bias. Shape errors are the most common bug in ML code.",
      ideas: [
        { h: "Dot product", p: "Multiply matching entries and add: [1, 2, 3] · [4, 5, 6] = 4 + 10 + 18 = 32. It is the weighted sum of a neuron." },
        { h: "Matrix multiplication", p: "(m × n) @ (n × p) gives (m × p). The inner sizes must match. X @ w computes a weighted sum for every row at once." },
        { h: "Broadcasting", p: "When shapes differ, NumPy stretches dimensions of size 1 to match: subtracting a (2,) mean from a (3, 2) array works row by row." },
      ],
      code: {
        title: "A neuron for every row",
        src: `import numpy as np

X = np.array([[1.0, 2.0],
              [3.0, 4.0],
              [5.0, 6.0]])     # 3 samples x 2 features
w = np.array([0.5, -1.0])      # one weight per feature
b = 0.25

z = X @ w + b                  # weighted sum for every sample
print(z)
print(X - X.mean(axis=0))      # broadcasting: subtract column means`,
        output: `[-1.25 -2.25 -3.25]
[[-2. -2.]
 [ 0.  0.]
 [ 2.  2.]]`,
      },
      mistakes: [
        "Using * (element-wise) when you meant @ (matrix product).",
        "Getting (n,) vs (n, 1) shapes mixed up: check .shape often.",
        "Relying on broadcasting you didn't intend, which silently produces a big matrix.",
      ],
      tryIt: "Create a (3, 4) weight matrix and a (4,) input vector. Predict the output shape, then check it.",
      lab: "build-a-neuron",
      refs: [
        { book: "klein-data-analysis", where: "Matrix Multiplication, Dot and Cross Product" },
        { book: "klein-python-ml", where: "Neural Networks, Structure, Weights and Matrices" },
      ],
      quiz: [
        { q: "Shapes (3, 2) @ (2, 4) give a result of shape…", options: ["(3, 4)", "(2, 2)", "(3, 2)", "An error"], why: "Outer sizes stay: 3 and 4." },
        { q: "What happens with (2, 3) @ (2, 3)?", options: ["An error: inner sizes 3 and 2 don't match", "A (2, 3) result", "A (3, 3) result", "A (2, 2) result"], why: "The columns of the first must equal the rows of the second." },
        { q: "What is np.dot([1, 2, 3], [4, 5, 6])?", answer: 32, why: "1×4 + 2×5 + 3×6 = 32." },
        { q: "Broadcasting a (3, 1) array with a (1, 4) array gives shape…", options: ["(3, 4)", "(3, 1)", "(1, 4)", "An error"], why: "Each size-1 dimension stretches to match the other." },
      ],
    },
    {
      slug: "random-and-probability",
      title: "Randomness, probability and synthetic data",
      minutes: 15,
      summary: "Reproducible random numbers, uniform and normal distributions, weighted choices, and simulating data.",
      why: "Train/test splits, weight initialisation, data augmentation and sampling from a language model all rely on randomness you can control.",
      ideas: [
        { h: "Seeds make randomness repeatable", p: "np.random.default_rng(42) gives the same sequence every run, so experiments can be reproduced." },
        { h: "Distributions", p: "Uniform: every value equally likely. Normal (bell curve): most values near the mean; about 68% within one standard deviation." },
        { h: "Weighted choices", p: "rng.choice(items, p=[...]) picks according to probabilities, just like a language model sampling the next token." },
        { h: "Law of large numbers", p: "With many trials, observed frequencies settle close to the true probabilities." },
      ],
      code: {
        title: "Dice, colours and heights",
        src: `import numpy as np

rng = np.random.default_rng(seed=42)        # same numbers every run
rolls = rng.integers(1, 7, size=60_000)      # dice: 1..6
print((np.bincount(rolls)[1:] / len(rolls)).round(2))

colours = rng.choice(["red", "green", "blue"], size=1000, p=[0.6, 0.3, 0.1])
print((colours == "red").mean().round(1))
heights = rng.normal(loc=160, scale=8, size=10_000)
print(round(heights.mean()), round(heights.std()))`,
        output: `[0.17 0.17 0.17 0.17 0.17 0.17]
0.6
160 8`,
      },
      mistakes: [
        "Forgetting the seed and being unable to reproduce a result.",
        "Using one global random state across a whole project.",
        "Treating a small sample's frequencies as the true probabilities.",
      ],
      tryIt: "Simulate 10,000 pairs of dice and plot how often each total from 2 to 12 appears.",
      lab: "next-word-machine",
      refs: [
        { book: "klein-data-analysis", where: "Python, Random Numbers and Probability; Weighted Probabilities; Synthetical Test Data" },
      ],
      quiz: [
        { q: "Why set a random seed?", options: ["So results can be repeated exactly", "To make numbers more random", "To speed up NumPy", "To avoid negative numbers"], why: "Same seed, same sequence." },
        { q: "A fair die is rolled 600 times. About how many sixes do you expect?", answer: 100, why: "600 × 1/6 = 100." },
        { q: "rng.choice([\"a\", \"b\"], p=[0.8, 0.2]) picks \"b\" about what percent of the time?", answer: 20, unit: "%", why: "Its probability is 0.2." },
        { q: "Normal distribution, mean 160, standard deviation 8: about 68% of values fall between…", options: ["152 and 168", "150 and 170", "144 and 176", "156 and 164"], why: "One standard deviation either side: 160 ± 8." },
      ],
    },
    {
      slug: "pandas-dataframes",
      title: "pandas Series and DataFrames",
      minutes: 20,
      summary: "Tables in Python: build and load DataFrames, select columns, filter rows, add columns, and use loc vs iloc.",
      why: "Almost every real dataset starts life as a table. pandas is how data scientists explore and clean it.",
      ideas: [
        { h: "Series and DataFrame", p: "A Series is one labelled column; a DataFrame is a table of Series sharing an index." },
        { h: "Look before you leap", p: "head(), info(), describe() and shape give a quick picture of size, types, missing values and ranges." },
        { h: "Select and filter", p: "df[\"col\"] picks a column; df[df[\"sales\"] > 125] keeps matching rows; df.loc uses labels, df.iloc uses positions." },
        { h: "New columns from old", p: "df[\"sales_k\"] = df[\"sales\"] / 1000 computes for every row at once." },
      ],
      code: {
        title: "A small sales table",
        src: `import pandas as pd

df = pd.DataFrame({
    "city":  ["Pune", "Leeds", "Austin", "Pune", "Austin"],
    "month": ["Jan", "Jan", "Jan", "Feb", "Feb"],
    "sales": [120, 95, 150, 130, 160],
})
print(df.shape)
print(df[df["sales"] > 125][["city", "sales"]])
df["sales_k"] = df["sales"] / 1000
print(df.loc[0, "city"], df.iloc[-1]["sales_k"])`,
        output: `(5, 3)
     city  sales
2  Austin    150
3    Pune    130
4  Austin    160
Pune 0.16`,
      },
      mistakes: [
        "Chained assignment like df[df.a > 1][\"b\"] = 0, which may not change df: use df.loc[df.a > 1, \"b\"] = 0.",
        "Confusing loc (labels) with iloc (positions).",
        "Forgetting that most methods return a new DataFrame unless you assign the result.",
      ],
      tryIt: "Load any CSV with pd.read_csv, then answer: how many rows, which columns have missing values, and what is the largest value in each numeric column?",
      refs: [
        { book: "klein-data-analysis", where: "Introduction into Pandas; Data Structures; Accessing and Changing values of DataFrames" },
      ],
      quiz: [
        { q: "df.shape is (500, 8). How many rows are there?", answer: 500, why: "shape is (rows, columns)." },
        { q: "Which selects rows by position?", options: ["df.iloc", "df.loc", "df.columns", "df.dtypes"], why: "i for integer position; loc uses labels." },
        { q: "What does df[df[\"age\"] >= 18] return?", options: ["Only the rows where age is at least 18", "A True/False column", "The ages sorted", "An error"], why: "A boolean mask inside [] filters rows." },
        { q: "Which method shows count, mean, std, min and max for numeric columns?", options: ["df.describe()", "df.head()", "df.info()", "df.sum()"], why: "describe() summarises distributions." },
      ],
    },
    {
      slug: "groupby-missing-binning",
      title: "groupby, missing values and binning",
      minutes: 20,
      summary: "Aggregate by category with groupby, find and fill NaN values, and turn numbers into bands with pd.cut.",
      why: "Summaries by group answer most business questions, and missing values break most models if you ignore them.",
      ideas: [
        { h: "Split, apply, combine", p: "df.groupby(\"city\")[\"sales\"].mean() splits rows by city, averages each group and combines the results." },
        { h: "Find missing values", p: "df.isna().sum() counts NaN per column. Most pandas statistics skip NaN by default." },
        { h: "Fill or drop", p: "fillna(df[col].median()) fills gaps; dropna() removes rows. The median is safer than the mean when there are outliers." },
        { h: "Binning", p: "pd.cut(ages, bins=[0, 30, 50, 100]) puts each age into an interval; labels give the bands names." },
      ],
      code: {
        title: "Fill, group, band",
        src: `import numpy as np
import pandas as pd

df = pd.DataFrame({
    "city":  ["Pune", "Leeds", "Austin", "Pune", "Austin", "Leeds"],
    "sales": [120, np.nan, 150, 130, 160, 85],
    "age":   [23, 37, 45, 61, 29, 52],
})
print(df["sales"].isna().sum())
df["sales"] = df["sales"].fillna(df["sales"].median())
print(df.groupby("city")["sales"].mean().to_dict())
df["band"] = pd.cut(df["age"], bins=[0, 30, 50, 100], labels=["young", "mid", "senior"])
print(df["band"].value_counts().sort_index().to_dict())`,
        output: `1
{'Austin': 155.0, 'Leeds': 107.5, 'Pune': 125.0}
{'young': 2, 'mid': 2, 'senior': 2}`,
      },
      mistakes: [
        "Filling missing values using statistics from the whole dataset before splitting train and test.",
        "Dropping every row with any NaN and losing most of the data.",
        "Forgetting that pd.cut intervals include the right edge by default.",
      ],
      tryIt: "Group a dataset by two columns at once and compute both the mean and the count.",
      refs: [
        { book: "klein-data-analysis", where: "Pandas: groupby; Dealing with NaN; Binning in Python and Pandas" },
      ],
      quiz: [
        { q: "What does df.groupby(\"team\")[\"score\"].mean() return?", options: ["The average score for each team", "One average for the whole table", "The teams sorted by score", "A count of teams"], why: "One result per group." },
        { q: "A column holds [4, NaN, 8, 6]. What does .mean() return in pandas?", answer: 6, why: "NaN is skipped: (4 + 8 + 6) ÷ 3 = 6." },
        { q: "Filling gaps with the median instead of the mean is safer when…", options: ["the column has outliers", "the column is text", "there are no missing values", "the data is sorted"], why: "Outliers drag the mean but barely move the median." },
        { q: "pd.cut(ages, bins=[0, 18, 65, 120]) puts age 18 in which bin?", options: ["(0, 18]", "(18, 65]", "(65, 120]", "No bin"], why: "Intervals are closed on the right by default, so 18 belongs to (0, 18]." },
      ],
    },
    {
      slug: "plotting-matplotlib",
      title: "Charts with Matplotlib",
      minutes: 15,
      summary: "Figures and axes, line, scatter, histogram and bar charts, labels and legends, and subplots.",
      why: "Plotting your data and your training curves is the fastest way to catch bugs and explain results.",
      ideas: [
        { h: "Figure and axes", p: "fig, ax = plt.subplots() gives a canvas (fig) and a plot area (ax). Draw on ax, save with fig.savefig." },
        { h: "Pick the chart for the question", p: "Change over time: line. Relationship between two numbers: scatter. Distribution: histogram. Comparing categories: bar." },
        { h: "Always label", p: "Title, axis labels with units, and a legend when there is more than one series." },
        { h: "Subplots", p: "plt.subplots(2, 3) gives a grid of 6 axes to compare views side by side." },
      ],
      code: {
        title: "Two charts in one figure",
        src: `import numpy as np
import matplotlib
matplotlib.use("Agg")          # draw without opening a window
import matplotlib.pyplot as plt

rng = np.random.default_rng(0)
x = np.linspace(0, 10, 50)
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9, 3.5))

ax1.plot(x, np.sin(x), label="sin")
ax1.plot(x, np.cos(x), "--", label="cos")
ax1.set_title("Lines"); ax1.legend()

ax2.hist(rng.normal(160, 8, 1000), bins=25, color="tab:orange")
ax2.set_title("Heights"); ax2.set_xlabel("height (cm)")

fig.tight_layout()
fig.savefig("charts.png", dpi=120)
print(len(fig.axes))`,
        output: "2",
      },
      mistakes: [
        "Pie charts for many categories: use a sorted bar chart.",
        "Missing units on axes.",
        "Truncated y-axes that exaggerate small differences.",
      ],
      tryIt: "Plot training loss per epoch from a list of numbers, with a log-scale y-axis.",
      refs: [
        { book: "klein-data-analysis", where: "Overview of Matplotlib; Subplots; Histograms and Bar Plots" },
      ],
      quiz: [
        { q: "Best chart to see how one numeric variable is distributed?", options: ["Histogram", "Pie chart", "Line chart", "Table"], why: "A histogram shows how many values fall in each range." },
        { q: "Best chart to see the relationship between two numeric variables?", options: ["Scatter plot", "Pie chart", "Bar chart", "Histogram"], why: "Each point is one row, with x and y as the two variables." },
        { q: "How many axes does plt.subplots(2, 3) create?", answer: 6, why: "2 rows × 3 columns." },
        { q: "What should every chart have?", options: ["A title and axis labels with units", "3D effects", "As many colours as possible", "A legend even with one series"], why: "Readers must know what they are looking at." },
      ],
    },
  ],
};
