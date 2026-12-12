import { py, type Exercise } from "./types";

export const M3: Exercise[] = [
  {
    lesson: "numpy-arrays",
    title: "Squash to 0…1 without a loop",
    task: "Finish `scale_0_1(a)`: return a NumPy array where the smallest value becomes 0, the largest becomes 1 and the rest sit in between. Use whole-array maths: no `for` loop.",
    starter: py`
import numpy as np

def scale_0_1(a):
    a = np.array(a, dtype=float)
    return a / a.max()

print(scale_0_1([10, 15, 20]))
`,
    solution: py`
import numpy as np

def scale_0_1(a):
    a = np.array(a, dtype=float)
    return (a - a.min()) / (a.max() - a.min())

print(scale_0_1([10, 15, 20]))
`,
    checks: [
      { label: "10, 15, 20 → 0, 0.5, 1", code: py`_close(scale_0_1([10, 15, 20]), np.array([0, 0.5, 1]), "scale_0_1([10, 15, 20])")` },
      { label: "Works with negatives", code: py`_close(scale_0_1([-4, 0, 4, 12]), np.array([0, 0.25, 0.5, 1]), "scale_0_1([-4, 0, 4, 12])")` },
      { label: "Returns a NumPy array", code: py`assert isinstance(scale_0_1([1, 2]), np.ndarray), "Return an np.ndarray"` },
    ],
    hints: ["Subtract the minimum first, so the smallest value becomes 0.", "Then divide by the range: `a.max() - a.min()`."],
  },
  {
    lesson: "matrices-and-broadcasting",
    title: "Centre every column",
    task: "Finish `center_columns(X)`: subtract each column's mean from that column, so every column averages 0. One line with broadcasting is enough.",
    starter: py`
import numpy as np

def center_columns(X):
    X = np.asarray(X, dtype=float)
    return X - X.mean()

X = np.array([[1, 10], [3, 30], [5, 50]])
print(center_columns(X))
`,
    solution: py`
import numpy as np

def center_columns(X):
    X = np.asarray(X, dtype=float)
    return X - X.mean(axis=0)

X = np.array([[1, 10], [3, 30], [5, 50]])
print(center_columns(X))
`,
    checks: [
      { label: "Each column now averages 0", code: py`R = center_columns(np.array([[1, 10], [3, 30], [5, 50]]))
_close(R.mean(axis=0), np.array([0.0, 0.0]), "column means after centring")` },
      { label: "Exact values", code: py`_close(center_columns(np.array([[2, 0], [4, 6]])), np.array([[-1, -3], [1, 3]]), "center_columns([[2, 0], [4, 6]])")` },
      { label: "Shape is unchanged", code: py`_eq(center_columns(np.ones((4, 3))).shape, (4, 3), "shape")` },
    ],
    hints: ["`X.mean()` is one number for the whole table. You want one mean per column.", "`X.mean(axis=0)` has shape (columns,), and broadcasting subtracts it from every row."],
  },
  {
    lesson: "reshape-and-stack",
    title: "Two lists, one table",
    task: "Finish `to_table(heights, weights)`: return a 2-D array with one row per person and two columns, height then weight. So 3 people give shape (3, 2).",
    starter: py`
import numpy as np

def to_table(heights, weights):
    return np.array([heights, weights])

print(to_table([150, 160, 170], [45, 52, 60]))
`,
    solution: py`
import numpy as np

def to_table(heights, weights):
    return np.column_stack([heights, weights])

print(to_table([150, 160, 170], [45, 52, 60]))
`,
    checks: [
      { label: "Shape is (people, 2)", code: py`_eq(to_table([1, 2, 3], [4, 5, 6]).shape, (3, 2), "to_table(...).shape")` },
      { label: "Each row is one person", code: py`_close(to_table([150, 160], [45, 52]), np.array([[150, 45], [160, 52]]), "to_table([150, 160], [45, 52])")` },
    ],
    hints: ["`np.array([heights, weights])` makes 2 rows (one per list). You want them as columns.", "Try `np.column_stack(...)`, or build it and then `.T` (transpose)."],
  },
  {
    lesson: "random-and-probability",
    title: "Roll 60,000 dice",
    task: "Finish `six_rate(n, seed)`: roll a fair six-sided die n times with `np.random.default_rng(seed)` and return the fraction of rolls that were 6. The same seed must give the same answer.",
    starter: py`
import numpy as np

def six_rate(n, seed):
    rng = np.random.default_rng(seed)
    rolls = rng.integers(1, 6, size=n)   # careful: is 6 included?
    return (rolls == 6).mean()

print(six_rate(60000, seed=1))
`,
    solution: py`
import numpy as np

def six_rate(n, seed):
    rng = np.random.default_rng(seed)
    rolls = rng.integers(1, 7, size=n)   # 1..6: the top end is excluded
    return float((rolls == 6).mean())

print(six_rate(60000, seed=1))
`,
    checks: [
      { label: "Close to 1/6 for many rolls", code: py`r = six_rate(60000, seed=3)
assert abs(r - 1/6) < 0.01, f"Got {r:.4f}. A fair die shows 6 about 1/6 ≈ 0.1667 of the time."` },
      { label: "Same seed, same answer", code: py`_eq(six_rate(1000, seed=42), six_rate(1000, seed=42), "two runs with seed 42")` },
    ],
    hints: ["`rng.integers(low, high)` never returns `high` itself.", "So for 1 to 6 you need `rng.integers(1, 7, size=n)`."],
  },
  {
    lesson: "pandas-dataframes",
    title: "Top of the class",
    task: "Finish `top_students(df, min_score)`: return a list of names whose score is at least `min_score`, highest score first.",
    starter: py`
import pandas as pd

def top_students(df, min_score):
    return list(df["name"])

df = pd.DataFrame({"name": ["Ana", "Ben", "Chen", "Dee"], "score": [72, 91, 85, 64]})
print(top_students(df, 80))
`,
    solution: py`
import pandas as pd

def top_students(df, min_score):
    good = df[df["score"] >= min_score]
    return list(good.sort_values("score", ascending=False)["name"])

df = pd.DataFrame({"name": ["Ana", "Ben", "Chen", "Dee"], "score": [72, 91, 85, 64]})
print(top_students(df, 80))
`,
    checks: [
      { label: "Filters and sorts", code: py`d = pd.DataFrame({"name": ["Ana", "Ben", "Chen", "Dee"], "score": [72, 91, 85, 64]})
_eq(top_students(d, 80), ["Ben", "Chen"], "top_students(df, 80)")` },
      { label: "‘At least’ includes the cut-off", code: py`d = pd.DataFrame({"name": ["X", "Y", "Z"], "score": [50, 70, 60]})
_eq(top_students(d, 60), ["Y", "Z"], "top_students(df, 60)")` },
      { label: "Nobody qualifies → empty list", code: py`d = pd.DataFrame({"name": ["X"], "score": [10]})
_eq(top_students(d, 99), [], "top_students(df, 99)")` },
    ],
    hints: ["Filter rows with a boolean mask: `df[df[\"score\"] >= min_score]`.", "Then `.sort_values(\"score\", ascending=False)` and take the `\"name\"` column as a list."],
  },
  {
    lesson: "reading-writing-data",
    title: "Read the sales file",
    task: "The shop's CSV arrives as text. Finish `revenue(csv_text)`: read it with pandas and return the total of price × quantity over all rows.",
    starter: py`
import io
import pandas as pd

def revenue(csv_text):
    df = pd.read_csv(io.StringIO(csv_text))
    return df["price"].sum()

data = """item,price,quantity
pen,10,3
book,250,1
bag,400,2
"""
print(revenue(data))
`,
    solution: py`
import io
import pandas as pd

def revenue(csv_text):
    df = pd.read_csv(io.StringIO(csv_text))
    return float((df["price"] * df["quantity"]).sum())

data = """item,price,quantity
pen,10,3
book,250,1
bag,400,2
"""
print(revenue(data))
`,
    checks: [
      { label: "Totals the example", code: py`_close(revenue("item,price,quantity\npen,10,3\nbook,250,1\nbag,400,2\n"), 1080, "revenue(example)")` },
      { label: "Works on another file", code: py`_close(revenue("item,price,quantity\nmilk,52.5,2\negg,6,12\n"), 177, "revenue(milk and eggs)")` },
    ],
    hints: ["`io.StringIO(text)` makes text behave like a file, so `pd.read_csv` can read it.", "Multiply the two columns row by row, `df[\"price\"] * df[\"quantity\"]`, then `.sum()`."],
  },
  {
    lesson: "groupby-missing-binning",
    title: "Fill gaps with the class average",
    task: "Some scores are missing (NaN). Finish `fill_by_class(df)`: fill each missing score with the average score of that student's class, and return the DataFrame.",
    starter: py`
import numpy as np
import pandas as pd

def fill_by_class(df):
    df = df.copy()
    df["score"] = df["score"].fillna(df["score"].mean())
    return df

df = pd.DataFrame({
    "cls": ["A", "A", "A", "B", "B"],
    "score": [80, np.nan, 90, 40, np.nan],
})
print(fill_by_class(df))
`,
    solution: py`
import numpy as np
import pandas as pd

def fill_by_class(df):
    df = df.copy()
    class_mean = df.groupby("cls")["score"].transform("mean")
    df["score"] = df["score"].fillna(class_mean)
    return df

df = pd.DataFrame({
    "cls": ["A", "A", "A", "B", "B"],
    "score": [80, np.nan, 90, 40, np.nan],
})
print(fill_by_class(df))
`,
    checks: [
      { label: "Gaps get their own class's mean", code: py`d = pd.DataFrame({"cls": ["A", "A", "A", "B", "B"], "score": [80, np.nan, 90, 40, np.nan]})
_close(list(fill_by_class(d)["score"]), [80, 85, 90, 40, 40], "filled scores")` },
      { label: "Doesn't change the original", code: py`d = pd.DataFrame({"cls": ["A", "A"], "score": [1.0, np.nan]})
fill_by_class(d)
assert d["score"].isna().sum() == 1, "Work on a copy: the original DataFrame should still have its NaN"` },
      { label: "Another table", code: py`d = pd.DataFrame({"cls": ["x", "y", "x", "y", "x"], "score": [np.nan, 10, 4, np.nan, 8]})
_close(list(fill_by_class(d)["score"]), [6, 10, 4, 10, 8], "filled scores")` },
    ],
    hints: ["`df.groupby(\"cls\")[\"score\"].transform(\"mean\")` gives every row its class's mean, lined up with the original rows.", "Pass that Series to `fillna(...)`: each gap takes the value from the same row."],
  },
  {
    lesson: "plotting-matplotlib",
    title: "Draw the week",
    task: "Finish `sales_chart(days, sales)`: make a line chart and return the figure. Give it the title `\"Sales this week\"`, x-label `\"Day\"` and y-label `\"Sales\"`. Press Run to see your chart.",
    starter: py`
import matplotlib.pyplot as plt

def sales_chart(days, sales):
    fig, ax = plt.subplots()
    ax.bar(days, sales)
    return fig

sales_chart(["Mon", "Tue", "Wed", "Thu", "Fri"], [12, 18, 9, 22, 30])
`,
    solution: py`
import matplotlib.pyplot as plt

def sales_chart(days, sales):
    fig, ax = plt.subplots()
    ax.plot(days, sales, marker="o")
    ax.set_title("Sales this week")
    ax.set_xlabel("Day")
    ax.set_ylabel("Sales")
    return fig

sales_chart(["Mon", "Tue", "Wed", "Thu", "Fri"], [12, 18, 9, 22, 30])
`,
    checks: [
      { label: "It's a line chart with the data", code: py`f = sales_chart(["a", "b", "c"], [3, 1, 2])
ax = f.axes[0]
assert ax.lines, "Use ax.plot(...) for a line chart (ax.bar makes bars)"
_eq(list(ax.lines[0].get_ydata()), [3, 1, 2], "the line's y values")` },
      { label: "Title and labels", code: py`ax = sales_chart(["a"], [1]).axes[0]
_eq(ax.get_title(), "Sales this week", "the title")
_eq(ax.get_xlabel(), "Day", "the x-label")
_eq(ax.get_ylabel(), "Sales", "the y-label")` },
    ],
    hints: ["`ax.plot(days, sales)` draws a line; `ax.bar` draws bars.", "Use `ax.set_title(...)`, `ax.set_xlabel(...)` and `ax.set_ylabel(...)`."],
  },
];
