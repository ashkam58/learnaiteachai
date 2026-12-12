import { py, type Exercise } from "./types";

export const M1: Exercise[] = [
  {
    lesson: "variables-and-types",
    title: "The shop till",
    task: "Prices arrive as text, like `\"12.50\"`. Finish `total_cost(price_text, quantity)` so it returns the total as a float, rounded to 2 decimal places.",
    starter: py`
def total_cost(price_text, quantity):
    # price_text is a str, quantity is an int
    total = price_text * quantity   # careful: what does str * int do?
    return total

print(total_cost("12.50", 3))
`,
    solution: py`
def total_cost(price_text, quantity):
    price = float(price_text)
    return round(price * quantity, 2)

print(total_cost("12.50", 3))
`,
    checks: [
      { label: "12.50 × 3 is 37.5", code: py`_close(total_cost("12.50", 3), 37.5, 'total_cost("12.50", 3)')` },
      { label: "Returns a float, not text", code: py`assert isinstance(total_cost("2", 2), float), "Return a number (float), not a string. Try float(price_text)."` },
      { label: "Rounds to 2 decimals", code: py`_eq(total_cost("0.1", 3), 0.3, 'total_cost("0.1", 3)')` },
    ],
    hints: ["`\"12.50\" * 3` repeats the text three times. Turn the text into a number first with `float(...)`.", "`round(x, 2)` keeps 2 decimal places."],
  },
  {
    lesson: "control-flow",
    title: "FizzBuzz robot",
    task: "Finish `fizzbuzz(n)`: return a list for the numbers 1 to n where multiples of 3 become `\"Fizz\"`, multiples of 5 become `\"Buzz\"`, multiples of both become `\"FizzBuzz\"`, and every other number stays a number.",
    starter: py`
def fizzbuzz(n):
    result = []
    for i in range(1, n + 1):
        if i % 3 == 0:
            result.append("Fizz")
        else:
            result.append(i)
    return result

print(fizzbuzz(15))
`,
    solution: py`
def fizzbuzz(n):
    result = []
    for i in range(1, n + 1):
        if i % 15 == 0:
            result.append("FizzBuzz")
        elif i % 3 == 0:
            result.append("Fizz")
        elif i % 5 == 0:
            result.append("Buzz")
        else:
            result.append(i)
    return result

print(fizzbuzz(15))
`,
    checks: [
      { label: "First five are right", code: py`_eq(fizzbuzz(5), [1, 2, "Fizz", 4, "Buzz"], "fizzbuzz(5)")` },
      { label: "15 is FizzBuzz", code: py`_eq(fizzbuzz(15)[-1], "FizzBuzz", "fizzbuzz(15)[-1]")` },
      { label: "Works for 30 numbers", code: py`r = fizzbuzz(30)
_eq(len(r), 30, "len(fizzbuzz(30))")
_eq(r[29], "FizzBuzz", "the 30th item")
_eq(r[24], "Buzz", "the 25th item")` },
    ],
    hints: ["Check the 'both' case first: if you test `% 3` first, 15 never reaches the FizzBuzz branch.", "A number divisible by 3 and 5 is divisible by 15."],
  },
  {
    lesson: "functions",
    title: "A careful average",
    task: "Write `average(nums, places=1)`: return the mean rounded to `places` decimals, or `None` when the list is empty (no crash!).",
    starter: py`
def average(nums, places=1):
    return sum(nums) / len(nums)

print(average([4, 5, 6]))
`,
    solution: py`
def average(nums, places=1):
    if not nums:
        return None
    return round(sum(nums) / len(nums), places)

print(average([4, 5, 6]))
`,
    checks: [
      { label: "Mean of 4, 5, 6 is 5.0", code: py`_eq(average([4, 5, 6]), 5.0, "average([4, 5, 6])")` },
      { label: "Rounds to 1 place by default", code: py`_eq(average([1, 2, 2]), 1.7, "average([1, 2, 2])")` },
      { label: "places=2 works", code: py`_eq(average([1, 2, 2], places=2), 1.67, "average([1, 2, 2], places=2)")` },
      { label: "Empty list gives None", code: py`_eq(average([]), None, "average([])")` },
    ],
    hints: ["An empty list is 'falsy': `if not nums: return None`.", "Use the `places` parameter inside `round(value, places)`."],
  },
  {
    lesson: "lists-dicts-sets",
    title: "Word counter",
    task: "Finish `word_counts(text)`: return a dict that maps each lowercase word to how many times it appears. Words are separated by spaces.",
    starter: py`
def word_counts(text):
    counts = {}
    for word in text.split():
        counts[word] = 1
    return counts

print(word_counts("The cat and the hat"))
`,
    solution: py`
def word_counts(text):
    counts = {}
    for word in text.lower().split():
        counts[word] = counts.get(word, 0) + 1
    return counts

print(word_counts("The cat and the hat"))
`,
    checks: [
      { label: "Counts repeats", code: py`_eq(word_counts("a b a"), {"a": 2, "b": 1}, 'word_counts("a b a")')` },
      { label: "Ignores capitals", code: py`_eq(word_counts("Sun sun SUN"), {"sun": 3}, 'word_counts("Sun sun SUN")')` },
      { label: "Works on a new sentence", code: py`r = word_counts("to be or not to be")
_eq(r["to"], 2, 'count of "to"')
_eq(len(r), 4, "number of different words")` },
    ],
    hints: ["`counts.get(word, 0)` gives 0 the first time you see a word.", "Lower-case the whole text once with `text.lower()`."],
  },
  {
    lesson: "classes-and-objects",
    title: "Piggy bank class",
    task: "Finish the `PiggyBank` class: `deposit(amount)` adds money, `withdraw(amount)` takes it out, and withdrawing more than the balance must raise a `ValueError` (and leave the balance unchanged).",
    starter: py`
class PiggyBank:
    def __init__(self, owner):
        self.owner = owner
        self.balance = 0

    def deposit(self, amount):
        self.balance = amount

    def withdraw(self, amount):
        self.balance -= amount

bank = PiggyBank("Zoya")
bank.deposit(10)
bank.deposit(5)
print(bank.owner, bank.balance)
`,
    solution: py`
class PiggyBank:
    def __init__(self, owner):
        self.owner = owner
        self.balance = 0

    def deposit(self, amount):
        self.balance += amount

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("Not enough money")
        self.balance -= amount

bank = PiggyBank("Zoya")
bank.deposit(10)
bank.deposit(5)
print(bank.owner, bank.balance)
`,
    checks: [
      { label: "Deposits add up", code: py`b = PiggyBank("T")
b.deposit(7); b.deposit(3)
_eq(b.balance, 10, "balance after depositing 7 then 3")` },
      { label: "Withdraw takes money out", code: py`b = PiggyBank("T")
b.deposit(20); b.withdraw(8)
_eq(b.balance, 12, "balance after 20 in, 8 out")` },
      { label: "Too much raises ValueError", code: py`b = PiggyBank("T")
b.deposit(5)
try:
    b.withdraw(9)
except ValueError:
    pass
else:
    raise AssertionError("withdraw(9) with only 5 inside should raise ValueError")
_eq(b.balance, 5, "balance after the refused withdrawal")` },
    ],
    hints: ["`self.balance = amount` replaces the balance. You want `+=`.", "Check first, then subtract: `if amount > self.balance: raise ValueError(\"Not enough money\")`."],
  },
  {
    lesson: "files-and-json",
    title: "Save the high scores",
    task: "Finish `save_scores(path, scores)` (write the dict as JSON) and `load_scores(path)` (read it back). If the file doesn't exist yet, `load_scores` must return an empty dict instead of crashing.",
    starter: py`
import json

def save_scores(path, scores):
    pass  # write scores to the file as JSON

def load_scores(path):
    with open(path) as f:
        return json.load(f)

save_scores("scores.json", {"Ravi": 120, "Mei": 95})
print(load_scores("scores.json"))
`,
    solution: py`
import json

def save_scores(path, scores):
    with open(path, "w") as f:
        json.dump(scores, f)

def load_scores(path):
    try:
        with open(path) as f:
            return json.load(f)
    except FileNotFoundError:
        return {}

save_scores("scores.json", {"Ravi": 120, "Mei": 95})
print(load_scores("scores.json"))
`,
    checks: [
      { label: "Saves and loads the same dict", code: py`import os, tempfile
p = os.path.join(tempfile.gettempdir(), "lf_check_scores.json")
save_scores(p, {"A": 1, "B": 22})
_eq(load_scores(p), {"A": 1, "B": 22}, "load_scores after save_scores")` },
      { label: "Missing file gives {}", code: py`import os, tempfile
p = os.path.join(tempfile.gettempdir(), "lf_no_such_file_123.json")
if os.path.exists(p): os.remove(p)
_eq(load_scores(p), {}, "load_scores of a missing file")` },
    ],
    hints: ["Open the file for writing with `open(path, \"w\")`, then `json.dump(scores, f)`.", "Wrap the reading in `try:` ... `except FileNotFoundError: return {}`."],
  },
];
