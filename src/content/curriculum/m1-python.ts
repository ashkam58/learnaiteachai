import type { Module } from "./types";

export const m1: Module = {
  slug: "python-foundations",
  n: 1,
  title: "Python Foundations",
  short: "Variables to classes: the Python every AI engineer uses daily.",
  description:
    "Learn Python from zero with short, hands-on lessons: values and types, decisions and loops, functions, lists and dictionaries, classes, files and JSON. Every lesson ends with a quiz.",
  seoTitle: "Learn Python for AI and data science: free beginner lessons with quizzes",
  ages: "12+ and adults",
  weeks: 3,
  accent: "yellow",
  books: ["downey-thinkpython", "miller-pythonds", "goodrich-dsa"],
  outcomes: [
    "Write and run small Python programs with confidence",
    "Choose the right built-in collection for a job",
    "Package logic into functions and classes",
    "Read and write files and JSON safely",
  ],
  project: { title: "Quiz-master CLI", brief: "A command-line quiz that loads questions from a JSON file, keeps score, and saves high scores back to disk." },
  lessons: [
    {
      slug: "variables-and-types",
      title: "Values, variables and types",
      minutes: 40,
      summary: "How Python stores numbers and text, the operators you will use every day, and how strings can be sliced.",
      why: "Every model, dataset and API call you will ever write starts with values held in variables. Getting types right avoids half of all beginner bugs.",
      ideas: [
        { h: "A variable is a name for a value", p: "Writing price = 250 sticks the label price on the value 250. Reassigning moves the label; it does not change the old value." },
        { h: "Every value has a type", p: "int (whole numbers), float (decimals), str (text), bool (True/False) and None (nothing yet). type(x) tells you which." },
        { h: "Three division-style operators", p: "/ always gives a float (7 / 2 is 3.5), // floors to a whole number (7 // 2 is 3) and % gives the remainder (7 % 2 is 1). ** is power." },
        { h: "Strings are sequences", p: "Index from 0 (s[0]) or from the end (s[-1]); slice with s[start:stop], where stop is not included. Strings cannot be changed in place." },
      ],
      code: {
        title: "Try it",
        src: `price = 250          # int
rate = 0.18          # float
name = "Asha"        # str
total = price * (1 + rate)
print(f"{name} pays {total:.2f}")
print(17 // 5, 17 % 5, 2 ** 10)
print(name[0], name[-1], name[1:3])`,
        output: `Asha pays 295.00
3 2 1024
A a sh`,
      },
      mistakes: [
        "Using = (assign) when you mean == (compare).",
        "Expecting 7 / 2 to give 3: in Python 3 it is 3.5. Use // for whole-number division.",
        "Trying to change one character of a string: build a new string instead.",
      ],
      tryIt: "Store your birth year in a variable and print how old you turn this year, using an f-string.",
      refs: [
        { book: "downey-thinkpython", where: "Ch. 1 Programming as a way of thinking", url: "https://allendowney.github.io/ThinkPython/chap01.html" },
        { book: "downey-thinkpython", where: "Ch. 2 Variables and Statements", url: "https://allendowney.github.io/ThinkPython/chap02.html" },
        { book: "miller-pythonds", where: "Ch. 1 Introduction: Review of Basic Python" },
        { book: "goodrich-dsa", where: "Ch. 1 Python Primer" },
      ],
      quiz: [
        { q: "What does 17 // 5 evaluate to?", answer: 3, why: "// is floor division: 17 ÷ 5 = 3.4, floored to 3.", hint: "How many whole 5s fit in 17?" },
        { q: "What does 17 % 5 evaluate to?", answer: 2, why: "% is the remainder: 17 = 3 × 5 + 2." },
        { q: "In Python 3, what is 7 / 2?", options: ["3.5, a float", "3, an int", "\"3.5\", a string", "An error"], why: "/ always returns a float in Python 3." },
        { q: "What does this print?", code: `s = "python"\nprint(s[1:4])`, options: ["yth", "pyt", "ytho", "thon"], why: "Slices include the start index (1, 'y') and stop before index 4, giving 'y', 't', 'h'." },
        { q: "Which line compares two values?", options: ["a == b", "a = b", "a =: b", "a => b"], why: "== compares; = assigns." },
      ],
    },
    {
      slug: "control-flow",
      title: "Decisions and loops",
      minutes: 35,
      summary: "if / elif / else, for and while loops, range, break, and list comprehensions.",
      why: "Programs become useful when they decide and repeat: checking a threshold, looping over a dataset, stopping when training has converged.",
      ideas: [
        { h: "if / elif / else", p: "Python checks conditions top to bottom and runs only the first block whose condition is true. Indentation marks the block." },
        { h: "for loops walk through anything iterable", p: "Lists, strings, dictionaries and range(start, stop, step) all work. range stops before stop." },
        { h: "while loops repeat until a condition fails", p: "Make sure something inside the loop moves you towards the exit, or it runs forever." },
        { h: "Comprehensions build lists in one line", p: "[n * n for n in range(5) if n % 2 == 1] reads as: square n, for each n, keeping only odd n." },
      ],
      code: {
        title: "Grading and squares",
        src: `scores = [72, 45, 90, 58]
for s in scores:
    if s >= 75:
        grade = "A"
    elif s >= 50:
        grade = "B"
    else:
        grade = "C"
    print(s, grade)

squares = [n * n for n in range(1, 6) if n % 2 == 1]
print(squares)`,
        output: `72 B
45 C
90 A
58 B
[1, 9, 25]`,
      },
      mistakes: [
        "Forgetting that range(1, 5) stops at 4.",
        "Putting a broad condition first in an if/elif chain so the specific ones never run.",
        "A while loop whose condition never becomes false.",
      ],
      tryIt: "Print the numbers 1 to 30, but print \"Fizz\" for multiples of 3, \"Buzz\" for multiples of 5 and \"FizzBuzz\" for both.",
      refs: [
        { book: "downey-thinkpython", where: "Ch. 5 Conditionals and Recursion", url: "https://allendowney.github.io/ThinkPython/chap05.html" },
        { book: "downey-thinkpython", where: "Ch. 7 Iteration and Search", url: "https://allendowney.github.io/ThinkPython/chap07.html" },
        { book: "miller-pythonds", where: "Ch. 1 Introduction: Control Structures" },
        { book: "goodrich-dsa", where: "Ch. 1.4 Control Flow" },
      ],
      quiz: [
        { q: "How many numbers does range(2, 10, 3) produce?", answer: 3, why: "It produces 2, 5 and 8; 11 would pass the stop value 10.", hint: "Start at 2 and keep adding 3 while below 10." },
        { q: "What does this print?", code: `total = 0\nfor i in range(1, 5):\n    total += i\nprint(total)`, answer: 10, why: "1 + 2 + 3 + 4 = 10. range(1, 5) stops before 5." },
        { q: "What is [x * 2 for x in range(4)]?", options: ["[0, 2, 4, 6]", "[2, 4, 6, 8]", "[0, 1, 2, 3]", "[0, 2, 4, 6, 8]"], why: "range(4) is 0, 1, 2, 3; doubling each gives 0, 2, 4, 6." },
        { q: "What does break do inside a loop?", options: ["Stops the loop immediately", "Skips to the next iteration", "Restarts the loop", "Ends the whole program"], why: "break exits the innermost loop; continue is the one that skips to the next iteration." },
        { q: "What does this print?", code: `n = 10\nwhile n > 1:\n    n = n // 2\nprint(n)`, answer: 1, why: "10 → 5 → 2 → 1, then the condition n > 1 is false." },
      ],
    },
    {
      slug: "functions",
      title: "Functions",
      minutes: 15,
      summary: "def, parameters, default values, return, scope, and passing functions to other functions.",
      why: "Functions let you name a piece of logic, test it on its own and reuse it. Every ML library is a big collection of well-named functions.",
      ideas: [
        { h: "def gives logic a name", p: "Parameters are the inputs; return hands back a result. A function with no return gives back None." },
        { h: "Default values make parameters optional", p: "def bmi(weight, height=1.6) can be called with one argument or two." },
        { h: "Local scope", p: "Names created inside a function live only inside it. Reassigning a parameter does not change the caller's variable." },
        { h: "Functions are values", p: "You can pass a function to another function, as in sorted(words, key=len)." },
      ],
      code: {
        title: "A small, testable function",
        src: `def bmi(weight_kg, height_m=1.6):
    """Body-mass index, rounded to 1 decimal."""
    return round(weight_kg / height_m ** 2, 1)

print(bmi(64))          # uses the default height
print(bmi(72, 1.8))

words = ["kiwi", "fig", "banana"]
print(sorted(words, key=len))`,
        output: `25.0
22.2
['fig', 'kiwi', 'banana']`,
      },
      mistakes: [
        "Printing inside a function instead of returning a value you can test.",
        "Using a mutable default such as def f(items=[]): the same list is shared between calls.",
        "Forgetting the parentheses: f is the function, f() calls it.",
      ],
      tryIt: "Write celsius_to_fahrenheit(c) and check it with 0 → 32 and 100 → 212.",
      refs: [
        { book: "downey-thinkpython", where: "Ch. 3 Functions", url: "https://allendowney.github.io/ThinkPython/chap03.html" },
        { book: "downey-thinkpython", where: "Ch. 6 Return Values", url: "https://allendowney.github.io/ThinkPython/chap06.html" },
        { book: "miller-pythonds", where: "Ch. 1 Introduction: Defining Functions" },
        { book: "goodrich-dsa", where: "Ch. 1.5 Functions" },
      ],
      quiz: [
        { q: "What does this print?", code: `def f(x, y=2):\n    return x ** y\nprint(f(3))`, answer: 9, why: "y takes its default 2, so 3 ** 2 = 9." },
        { q: "A function without a return statement returns…", options: ["None", "0", "An empty string", "An error"], why: "Python returns None automatically." },
        { q: "What does this print?", code: `def add(a, b):\n    a = a + b\n    return a\n\nx = 1\nadd(x, 5)\nprint(x)`, answer: 1, why: "Inside add, a is a local name. Rebinding it does not change x, and the returned 6 is thrown away." },
        { q: "What is sorted([\"bb\", \"a\", \"ccc\"], key=len)?", options: ["['a', 'bb', 'ccc']", "['ccc', 'bb', 'a']", "['a', 'ccc', 'bb']", "['bb', 'a', 'ccc']"], why: "key=len sorts by length: 1, 2, 3 characters." },
        { q: "What is the best reason to write a function?", options: ["To reuse and test one piece of logic in one place", "To make every program run faster", "Because Python requires at least one", "To hide errors from users"], why: "Functions are about naming, reuse and testing." },
      ],
    },
    {
      slug: "lists-dicts-sets",
      title: "Lists, tuples, dictionaries and sets",
      minutes: 20,
      summary: "Python's four workhorse collections: when to use each, their key methods, and why membership tests differ in speed.",
      why: "Datasets, vocabularies, word counts and lookup tables are all built from these four. Picking the right one can make code thousands of times faster.",
      ideas: [
        { h: "list: ordered and changeable", p: "Append, insert, sort and index by position. Checking x in a_list looks at items one by one." },
        { h: "tuple: ordered and fixed", p: "Use for records that should not change, like a coordinate (3, 4). Tuples can be dictionary keys; lists cannot." },
        { h: "dict: key → value lookups", p: "stock['apple'] finds the value directly by hashing the key, so lookups stay fast even with millions of keys." },
        { h: "set: unique items, fast membership", p: "Duplicates disappear automatically; x in a_set is a hash lookup. Great for 'have I seen this before?'." },
      ],
      code: {
        title: "All four at once",
        src: `fruits = ["apple", "mango"]
fruits.append("kiwi")
point = (3, 4)                 # tuple: fixed
stock = {"apple": 5, "mango": 0}
stock["kiwi"] = 12
seen = {"apple", "kiwi", "apple"}

print(fruits, point[0], stock["kiwi"], len(seen))
print("mango" in stock, sorted(stock, key=stock.get))`,
        output: `['apple', 'mango', 'kiwi'] 3 12 2
True ['mango', 'apple', 'kiwi']`,
      },
      mistakes: [
        "Using a list to check membership thousands of times; use a set.",
        "Reading a missing dict key with d[k] (KeyError); use d.get(k, default).",
        "Changing a list while looping over it.",
      ],
      tryIt: "Count how often each word appears in a sentence using a dictionary, then print the three most common words.",
      refs: [
        { book: "downey-thinkpython", where: "Ch. 9 Lists", url: "https://allendowney.github.io/ThinkPython/chap09.html" },
        { book: "downey-thinkpython", where: "Ch. 10 Dictionaries", url: "https://allendowney.github.io/ThinkPython/chap10.html" },
        { book: "downey-thinkpython", where: "Ch. 11 Tuples", url: "https://allendowney.github.io/ThinkPython/chap11.html" },
        { book: "miller-pythonds", where: "Ch. 1 Introduction: Built-in Collection Data Types" },
        { book: "goodrich-dsa", where: "Ch. 1.2 Objects in Python; Ch. 5 Array-Based Sequences" },
      ],
      quiz: [
        { q: "Which collection removes duplicates automatically?", options: ["set", "list", "tuple", "str"], why: "A set stores each value at most once." },
        { q: "What does this print?", code: `d = {"a": 1, "b": 2}\nd["a"] += 10\nprint(sum(d.values()))`, answer: 13, why: "d becomes {'a': 11, 'b': 2}; 11 + 2 = 13." },
        { q: "Which of these cannot be changed after it is created?", options: ["tuple", "list", "dict", "set"], why: "Tuples are immutable." },
        { q: "What does this print?", code: `nums = [3, 1, 2]\nnums.sort()\nprint(nums[-1] - nums[0])`, answer: 2, why: "After sorting, nums is [1, 2, 3]; 3 − 1 = 2." },
        { q: "For a large collection, x in a_set is usually…", options: ["Much faster than x in a list of the same size", "Slower than a list", "Exactly as fast as a list", "Not allowed"], why: "Sets use hashing (about O(1)); lists are scanned item by item (O(n))." },
      ],
    },
    {
      slug: "classes-and-objects",
      title: "Classes and objects",
      minutes: 20,
      summary: "Bundle data and behaviour into classes: __init__, methods, self, and inheritance.",
      why: "scikit-learn models, PyTorch layers and web frameworks are all classes. Understanding objects lets you read and extend real AI code.",
      ideas: [
        { h: "A class is a blueprint", p: "Each object made from it (an instance) has its own attributes, set up in __init__." },
        { h: "Methods are functions that belong to the class", p: "Their first parameter, self, is the object the method was called on." },
        { h: "Inheritance reuses behaviour", p: "class SavingsAccount(Account) gets every Account method and can add or override some." },
        { h: "Protect your invariants", p: "Methods can refuse bad input (raise ValueError) so an object never ends up in an impossible state." },
      ],
      code: {
        title: "An account with rules",
        src: `class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        self.balance += amount
        return self.balance

class SavingsAccount(Account):
    def add_interest(self, rate):
        return self.deposit(self.balance * rate)

acc = SavingsAccount("Ravi", 1000)
acc.deposit(500)
print(acc.add_interest(0.1))`,
        output: "1650.0",
      },
      mistakes: [
        "Forgetting self as the first parameter of a method.",
        "Storing data on the class instead of on self, so every object shares it.",
        "Building deep inheritance chains when a simple function would do.",
      ],
      tryIt: "Write a Stopwatch class with start(), stop() and elapsed() methods.",
      refs: [
        { book: "downey-thinkpython", where: "Ch. 14 Classes and Functions", url: "https://allendowney.github.io/ThinkPython/chap14.html" },
        { book: "downey-thinkpython", where: "Ch. 17 Inheritance", url: "https://allendowney.github.io/ThinkPython/chap17.html" },
        { book: "goodrich-dsa", where: "Ch. 2 Object-Oriented Programming" },
        { book: "miller-pythonds", where: "Ch. 1 Introduction: Object-Oriented Programming in Python" },
      ],
      quiz: [
        { q: "What does __init__ do?", options: ["Sets up a new object's starting attributes", "Deletes an object", "Imports a module", "Prints the object"], why: "__init__ runs when an object is created." },
        { q: "In class B(A):, B…", options: ["inherits A's methods and can add its own", "replaces A everywhere", "must rewrite every method", "cannot call A's methods"], why: "That is inheritance." },
        { q: "Using the Account class from this lesson, what does this print?", code: `a = Account("Mia", 50)\na.deposit(25)\nprint(a.balance)`, answer: 75, why: "deposit adds 25 to the starting balance of 50." },
        { q: "Inside a method, what is self?", options: ["The object the method was called on", "The class name as a string", "A keyword for global variables", "The parent class"], why: "acc.deposit(5) passes acc as self." },
      ],
    },
    {
      slug: "files-and-json",
      title: "Files, JSON and errors",
      minutes: 15,
      summary: "Read and write files with with-blocks, turn Python data into JSON and back, and handle errors with try / except.",
      why: "Datasets arrive as files, APIs speak JSON, and real programs must keep going when a file is missing.",
      ideas: [
        { h: "with open(...) as f", p: "The with-block closes the file for you, even if an error happens halfway." },
        { h: "JSON is text that looks like Python data", p: "json.dumps turns dicts and lists into a JSON string; json.loads turns the string back. True becomes true, None becomes null." },
        { h: "Catch the errors you expect", p: "try / except FileNotFoundError lets you recover from a missing file without hiding other bugs." },
      ],
      code: {
        title: "Round-trip through JSON",
        src: `import json

student = {"name": "Zoe", "scores": [88, 92], "active": True}
text = json.dumps(student)
print(text)

back = json.loads(text)
print(back["scores"][1] - back["scores"][0])

try:
    with open("missing.txt") as f:
        data = f.read()
except FileNotFoundError:
    print("No file yet, starting fresh")`,
        output: `{"name": "Zoe", "scores": [88, 92], "active": true}
4
No file yet, starting fresh`,
      },
      mistakes: [
        "Catching every exception with a bare except: and hiding real bugs.",
        "Forgetting to close files (use with).",
        "Assuming a JSON number keeps its Python type: tuples come back as lists.",
      ],
      tryIt: "Save a list of high scores to scores.json, then load it back and add a new score.",
      refs: [
        { book: "downey-thinkpython", where: "Ch. 13 Files and Databases", url: "https://allendowney.github.io/ThinkPython/chap13.html" },
        { book: "miller-pythonds", where: "Appendix: JSON" },
        { book: "klein-data-analysis", where: "Reading and Writing Data Files" },
      ],
      quiz: [
        { q: "Python's True becomes what in JSON text?", options: ["true", "True", "1", "\"True\""], why: "JSON uses lowercase true, false and null." },
        { q: "Why use with open(...) as f:?", options: ["It closes the file automatically, even after an error", "It makes reading faster", "It is required for JSON", "It encrypts the file"], why: "The context manager guarantees the file is closed." },
        { q: "json.loads turns…", options: ["a JSON string into Python objects", "Python objects into a JSON string", "a file name into a file", "a dict into a list"], why: "loads = load from string; dumps = dump to string." },
        { q: "Which exception do you get when opening a file that doesn't exist?", options: ["FileNotFoundError", "ValueError", "KeyError", "IndexError"], why: "It is a subclass of OSError raised by open()." },
      ],
    },
  ],
};
