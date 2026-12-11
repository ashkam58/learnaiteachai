import type { Module } from "./types";

export const m2: Module = {
  slug: "algorithms-and-data-structures",
  n: 2,
  title: "Algorithms and Data Structures",
  short: "Big-O, stacks, queues, recursion, searching, sorting, trees and graphs.",
  description:
    "Think like a computer scientist: measure how algorithms scale, use the right data structure, and master recursion, searching, sorting, trees and graphs in Python, the skills every coding interview tests.",
  seoTitle: "Data structures and algorithms in Python: free interactive lessons and quizzes",
  ages: "14+ and adults",
  weeks: 4,
  accent: "blue",
  books: ["goodrich-dsa", "miller-pythonds"],
  outcomes: [
    "Estimate the Big-O cost of code and Python built-ins",
    "Implement stacks, queues, linked lists, heaps and binary search trees",
    "Write recursive solutions with clear base cases",
    "Search, sort and traverse graphs with BFS and DFS",
  ],
  project: { title: "Route planner", brief: "Load a small city map as a graph, find the fewest-stops route with BFS and the shortest-distance route with Dijkstra, and compare their speed." },
  lessons: [
    {
      slug: "big-o-analysis",
      title: "Algorithm analysis and Big-O",
      minutes: 20,
      summary: "How to describe the growth of an algorithm's running time, and the real costs of Python's lists, dicts and sets.",
      why: "Code that is fine on 100 rows can take hours on 10 million. Big-O lets you spot that before you run it.",
      ideas: [
        { h: "Count steps, not seconds", p: "Big-O describes how the number of steps grows with the input size n, ignoring constants and smaller terms: 3n² + 5n + 2 is O(n²)." },
        { h: "The usual suspects", p: "O(1) constant, O(log n) halving, O(n) one pass, O(n log n) good sorting, O(n²) all pairs, O(2ⁿ) all subsets." },
        { h: "Know your built-ins", p: "list[i] and append are O(1); insert(0, x), pop(0) and x in list are O(n); dict and set lookups average O(1)." },
        { h: "Trade memory for time", p: "Remembering what you have seen in a set turns an all-pairs O(n²) check into a single O(n) pass." },
      ],
      code: {
        title: "Same answer, very different cost",
        src: `def has_duplicate_slow(items):      # O(n²): compare every pair
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            if items[i] == items[j]:
                return True
    return False

def has_duplicate_fast(items):      # O(n): remember what we've seen
    seen = set()
    for x in items:
        if x in seen:
            return True
        seen.add(x)
    return False

data = list(range(2000)) + [7]
print(has_duplicate_slow(data), has_duplicate_fast(data))`,
        output: "True True",
      },
      mistakes: [
        "Keeping constants: O(2n) is just O(n).",
        "Calling x in a_list inside a loop and creating an accidental O(n²).",
        "Optimising code that runs once on tiny data instead of the real bottleneck.",
      ],
      tryIt: "Time both functions on lists of 1,000, 2,000 and 4,000 items. How does each time grow when n doubles?",
      refs: [
        { book: "goodrich-dsa", where: "Ch. 3 Algorithm Analysis" },
        { book: "miller-pythonds", where: "Ch. 2 Algorithm Analysis" },
      ],
      quiz: [
        { q: "An algorithm takes 3n² + 5n + 2 steps. What is its Big-O?", options: ["O(n²)", "O(n)", "O(3n² + 5n + 2)", "O(n³)"], why: "Keep the fastest-growing term and drop constants." },
        { q: "Doubling n makes an O(n²) algorithm roughly how many times slower?", answer: 4, why: "(2n)² = 4n²." },
        { q: "Which grows slowest for large n?", options: ["O(log n)", "O(n)", "O(n log n)", "O(n²)"], why: "Logarithms grow very slowly: log₂ of a billion is only about 30." },
        { q: "What is the average cost of key in my_dict?", options: ["O(1)", "O(n)", "O(log n)", "O(n²)"], why: "Dictionaries hash the key straight to its slot." },
        { q: "A loop halves n each time until n reaches 1. How many times does it run for n = 1024?", answer: 10, why: "1024 = 2¹⁰, so it halves 10 times." },
      ],
    },
    {
      slug: "stacks-queues-deques",
      title: "Stacks, queues and deques",
      minutes: 20,
      summary: "Last-in-first-out stacks, first-in-first-out queues and double-ended deques, with a bracket checker and a line simulation.",
      why: "Undo buttons, browser history, job queues and breadth-first search are all built on these three structures.",
      ideas: [
        { h: "Stack: last in, first out", p: "Push and pop at the same end. A Python list works: append to push, pop() to pop, both O(1)." },
        { h: "Queue: first in, first out", p: "Join at the back, leave from the front. Use collections.deque: list.pop(0) is O(n) but deque.popleft() is O(1)." },
        { h: "Deque: both ends", p: "Add or remove at either end in O(1). Handy for sliding windows and palindrome checks." },
      ],
      code: {
        title: "Balanced brackets and a fair queue",
        src: `from collections import deque

def balanced(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in text:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack

print(balanced("{[()()]}"), balanced("([)]"))

line = deque(["Asha", "Ben"])
line.append("Chen")         # join at the back
print(line.popleft())       # first in, first out`,
        output: `True False
Asha`,
      },
      mistakes: [
        "Using list.pop(0) for a big queue (O(n) each time).",
        "Popping from an empty stack: check first.",
        "Mixing up which end is the top.",
      ],
      tryIt: "Use a deque to check whether a word is a palindrome by comparing letters from both ends.",
      refs: [
        { book: "miller-pythonds", where: "Ch. 3 Basic Data Structures: Stacks, Queues, Deques" },
        { book: "goodrich-dsa", where: "Ch. 6 Stacks, Queues, and Deques" },
      ],
      quiz: [
        { q: "Push 1, push 2, push 3, pop, push 4, pop. What is on top of the stack now?", answer: 2, why: "[1, 2, 3] → pop 3 → [1, 2] → push 4 → [1, 2, 4] → pop 4 → [1, 2]. The top is 2." },
        { q: "A queue serves items in which order?", options: ["First in, first out (FIFO)", "Last in, first out (LIFO)", "Smallest first", "Random order"], why: "Like a line at a counter." },
        { q: "Why use collections.deque instead of a list for a queue?", options: ["popleft() is O(1), while list.pop(0) is O(n)", "Deques use less memory for numbers", "Lists cannot hold strings", "Deques are sorted automatically"], why: "Removing the first list item shifts every other item." },
        { q: "Which structure does an Undo button naturally use?", options: ["Stack", "Queue", "Set", "Dictionary"], why: "The most recent action is undone first: last in, first out." },
        { q: "Is \"(()\" balanced?", options: ["No: one bracket is never closed", "Yes", "Only in Python 3", "It depends on the spaces"], why: "After reading it, one '(' is left on the stack." },
      ],
    },
    {
      slug: "linked-lists",
      title: "Linked lists",
      minutes: 20,
      summary: "Nodes that point to the next node: fast inserts at the front, slow access by position, and how they compare with Python lists.",
      why: "Linked structures are the building blocks of trees and graphs, and the classic interview topic.",
      ideas: [
        { h: "Nodes and links", p: "Each node stores a value and a reference to the next node. The list only needs to remember its head." },
        { h: "Cheap at the front", p: "Adding or removing at the head is O(1): no shifting, just re-pointing." },
        { h: "Slow by position", p: "To reach item k you must walk k links: O(k). Python's list (a dynamic array) reaches any index in O(1)." },
        { h: "Doubly linked lists", p: "Nodes that also point backwards allow O(1) removal anywhere you already have a reference to." },
      ],
      code: {
        title: "A minimal singly linked list",
        src: `class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next

class LinkedList:
    def __init__(self):
        self.head = None
        self.size = 0

    def push_front(self, value):          # O(1)
        self.head = Node(value, self.head)
        self.size += 1

    def __iter__(self):
        node = self.head
        while node:
            yield node.value
            node = node.next

songs = LinkedList()
for s in ["intro", "verse", "chorus"]:
    songs.push_front(s)
print(list(songs), songs.size)`,
        output: "['chorus', 'verse', 'intro'] 3",
      },
      mistakes: [
        "Losing the rest of the list by overwriting head before saving it.",
        "Forgetting the empty-list case (head is None).",
        "Using a linked list in Python where a list or deque would be simpler and faster.",
      ],
      tryIt: "Add a pop_front() method that returns the first value and handles the empty list.",
      refs: [
        { book: "goodrich-dsa", where: "Ch. 7 Linked Lists" },
        { book: "miller-pythonds", where: "Ch. 3 Implementing an Unordered List: Linked Lists" },
      ],
      quiz: [
        { q: "What does it cost to insert at the front of a singly linked list?", options: ["O(1)", "O(n)", "O(log n)", "O(n²)"], why: "Only the head pointer changes." },
        { q: "What does it cost to reach the k-th item of a linked list?", options: ["O(k): walk from the head", "O(1)", "O(log k)", "O(k²)"], why: "There is no index; you follow k links." },
        { q: "push_front 'a', then 'b', then 'c'. Which value comes first when you iterate?", options: ["c", "a", "b", "None"], why: "Each push puts the new value at the front." },
        { q: "Python's built-in list is actually…", options: ["a dynamic array", "a linked list", "a hash table", "a tree"], why: "It stores references in one contiguous block and grows it when needed." },
      ],
    },
    {
      slug: "recursion",
      title: "Recursion",
      minutes: 20,
      summary: "Functions that call themselves on smaller problems: base cases, the call stack, and memoisation.",
      why: "Trees, divide-and-conquer sorting and many search problems are naturally recursive. Backpropagation itself is a chain of the same idea.",
      ideas: [
        { h: "Three laws", p: "A recursive function needs a base case, must move towards it, and must call itself." },
        { h: "The call stack", p: "Each call waits on the stack until the smaller call returns. Too many levels raises RecursionError." },
        { h: "Overlapping subproblems", p: "Plain recursive Fibonacci recomputes the same values exponentially often. Caching (memoisation) makes it linear." },
      ],
      code: {
        title: "Sum a list and fast Fibonacci",
        src: `from functools import lru_cache

def total(nums):
    if not nums:                         # base case
        return 0
    return nums[0] + total(nums[1:])     # smaller problem

@lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(total([4, 7, 1]), fib(30))`,
        output: "12 832040",
      },
      mistakes: [
        "No base case, or a base case that is never reached.",
        "Recursing on the same size problem.",
        "Using recursion for very deep problems (thousands of levels) in Python: use a loop.",
      ],
      tryIt: "Write a recursive function that reverses a string.",
      refs: [
        { book: "miller-pythonds", where: "Ch. 4 Recursion" },
        { book: "goodrich-dsa", where: "Ch. 4 Recursion" },
      ],
      quiz: [
        { q: "What does this print?", code: `def f(n):\n    if n == 0:\n        return 1\n    return 2 * f(n - 1)\n\nprint(f(5))`, answer: 32, why: "f(n) = 2ⁿ, so f(5) = 32." },
        { q: "What happens if a recursive function never reaches a base case?", options: ["Python raises RecursionError", "It returns None", "It loops quietly forever", "It returns 0"], why: "The call stack fills up and Python stops it." },
        { q: "For the function above, how many calls does f(4) make in total, including f(4) itself?", answer: 5, why: "f(4), f(3), f(2), f(1), f(0)." },
        { q: "Why is plain recursive Fibonacci slow?", options: ["It recomputes the same values over and over", "Python can't add big numbers", "Recursion is always slow", "It uses floating point"], why: "fib(n − 2) is computed inside fib(n − 1) and again on its own, so calls grow exponentially." },
      ],
    },
    {
      slug: "searching-and-hashing",
      title: "Searching and hashing",
      minutes: 20,
      summary: "Linear search, binary search on sorted data, and how hash tables find things in constant time.",
      why: "Finding things fast is the heart of databases, search engines and vector stores for AI apps.",
      ideas: [
        { h: "Linear search: O(n)", p: "Check items one by one. Works on anything, but a missing item costs a full pass." },
        { h: "Binary search: O(log n)", p: "On sorted data, compare with the middle and throw away half each time. A million items need about 20 comparisons." },
        { h: "Hashing: about O(1)", p: "A hash function turns a key into a slot number. Two keys in one slot is a collision; good tables keep a low load factor and handle collisions." },
      ],
      code: {
        title: "Binary search that counts its steps",
        src: `def binary_search(items, target):
    lo, hi, steps = 0, len(items) - 1, 0
    while lo <= hi:
        steps += 1
        mid = (lo + hi) // 2
        if items[mid] == target:
            return mid, steps
        if items[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1, steps

data = list(range(0, 1000, 5))      # 200 sorted numbers
print(binary_search(data, 735))`,
        output: "(147, 7)",
      },
      mistakes: [
        "Running binary search on unsorted data.",
        "Off-by-one errors in lo/hi updates (lo = mid, not mid + 1, can loop forever).",
        "Using mutable objects like lists as dictionary keys.",
      ],
      tryIt: "Change binary_search to return where the target would be inserted if it's missing.",
      refs: [
        { book: "miller-pythonds", where: "Ch. 5 Sorting and Searching: Searching, Hashing" },
        { book: "goodrich-dsa", where: "Ch. 10 Maps, Hash Tables, and Skip Lists" },
      ],
      quiz: [
        { q: "Binary search needs the data to be…", options: ["sorted", "unique", "numbers only", "smaller than 1,000 items"], why: "Halving only works if order tells you which half to keep." },
        { q: "At most how many comparisons does binary search need for 1,000,000 sorted items?", answer: 20, why: "2²⁰ = 1,048,576, which is just over a million." },
        { q: "Two keys hash to the same slot. This is called…", options: ["a collision", "a rehash", "an overflow", "a key error"], why: "Collisions are normal; the table resolves them by chaining or probing." },
        { q: "Linear search on 500 items for a value that isn't there makes how many comparisons?", answer: 500, why: "It must check every item before giving up." },
      ],
    },
    {
      slug: "sorting-algorithms",
      title: "Sorting algorithms",
      minutes: 25,
      summary: "Bubble, insertion and selection sort, then merge sort and quicksort, and what Python's sorted() does.",
      why: "Sorting powers ranking, deduplication, binary search and countless data pipelines, and it is the classic way to learn divide and conquer.",
      ideas: [
        { h: "Simple sorts are O(n²)", p: "Bubble, selection and insertion sort compare pairs repeatedly. Insertion sort is quick on nearly sorted data." },
        { h: "Merge sort: O(n log n) always", p: "Split in half, sort each half recursively, merge. Stable, but needs extra memory." },
        { h: "Quicksort: fast on average", p: "Partition around a pivot. Average O(n log n), worst case O(n²) when pivots are always extreme." },
        { h: "Use sorted() in practice", p: "Python's Timsort is stable and O(n log n). key= lets you sort by any feature." },
      ],
      code: {
        title: "Merge sort and a stable key sort",
        src: `def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]

print(merge_sort([38, 27, 43, 3, 9, 82, 10]))
people = [("Ana", 31), ("Bo", 25), ("Cy", 31)]
print(sorted(people, key=lambda p: p[1]))`,
        output: `[3, 9, 10, 27, 38, 43, 82]
[('Bo', 25), ('Ana', 31), ('Cy', 31)]`,
      },
      mistakes: [
        "Writing your own sort in production instead of using sorted().",
        "Forgetting that list.sort() returns None.",
        "Choosing the first element as quicksort pivot on already-sorted data.",
      ],
      tryIt: "Implement insertion sort and count how many swaps it makes on a sorted list versus a reversed list.",
      refs: [
        { book: "miller-pythonds", where: "Ch. 5 Sorting and Searching: Sorting" },
        { book: "goodrich-dsa", where: "Ch. 12 Sorting and Selection" },
      ],
      quiz: [
        { q: "What is merge sort's worst-case running time?", options: ["O(n log n)", "O(n²)", "O(n)", "O(log n)"], why: "It always splits evenly and merges in linear time at each of log n levels." },
        { q: "Bubble sort on [3, 1, 2]: what does the list look like after the first full pass?", options: ["[1, 2, 3]", "[1, 3, 2]", "[3, 1, 2]", "[2, 1, 3]"], why: "Swap 3 and 1 → [1, 3, 2]; swap 3 and 2 → [1, 2, 3]." },
        { q: "A stable sort keeps…", options: ["equal items in their original order", "the list's memory address", "only unique items", "the first item fixed"], why: "Ana stays before Cy because both are 31 and Ana came first." },
        { q: "Quicksort hits its O(n²) worst case when…", options: ["the pivot is always the smallest or largest item", "the list has duplicates", "the list is short", "it is written recursively"], why: "Each partition then removes only one item." },
      ],
    },
    {
      slug: "trees-and-heaps",
      title: "Trees, heaps and binary search trees",
      minutes: 25,
      summary: "Tree vocabulary and traversals, priority queues with binary heaps, and fast lookups with binary search trees.",
      why: "Decision trees, file systems, database indexes and task schedulers are trees. Heaps run every priority queue.",
      ideas: [
        { h: "Vocabulary", p: "Root, parent, child, leaf, depth and height. A binary tree gives every node at most two children." },
        { h: "Traversals", p: "Pre-order (node first), in-order (left, node, right) and post-order (node last). In-order on a BST gives sorted keys." },
        { h: "Binary search trees", p: "Smaller keys go left, larger go right, so search costs O(height). Balanced trees keep height about log n; sorted inserts make a chain." },
        { h: "Binary heaps", p: "A complete tree where each parent is no larger than its children. heapq gives push and pop of the smallest in O(log n)." },
      ],
      code: {
        title: "A priority queue and a tiny BST",
        src: `import heapq

tasks = []
heapq.heappush(tasks, (2, "write tests"))
heapq.heappush(tasks, (1, "fix login bug"))
heapq.heappush(tasks, (3, "update docs"))
print(heapq.heappop(tasks))        # smallest priority first

class BST:
    def __init__(self, key):
        self.key, self.left, self.right = key, None, None

    def insert(self, key):
        side = "left" if key < self.key else "right"
        child = getattr(self, side)
        if child:
            child.insert(key)
        else:
            setattr(self, side, BST(key))

    def inorder(self):
        left = self.left.inorder() if self.left else []
        right = self.right.inorder() if self.right else []
        return left + [self.key] + right

root = BST(50)
for k in [30, 70, 20, 40, 60]:
    root.insert(k)
print(root.inorder())`,
        output: `(1, 'fix login bug')
[20, 30, 40, 50, 60, 70]`,
      },
      mistakes: [
        "Inserting sorted data into a plain BST and getting O(n) searches.",
        "Expecting heapq to keep the whole list sorted: only index 0 is guaranteed.",
        "Confusing depth (from the root down) with height (from the node to the deepest leaf).",
      ],
      tryIt: "Add a contains(key) method to the BST and count how many nodes it visits.",
      refs: [
        { book: "miller-pythonds", where: "Ch. 6 Trees and Tree Algorithms" },
        { book: "goodrich-dsa", where: "Ch. 8 Trees; Ch. 9 Priority Queues; Ch. 11 Search Trees" },
      ],
      quiz: [
        { q: "An in-order traversal of a binary search tree visits keys in…", options: ["sorted order", "insertion order", "reverse order", "random order"], why: "Left subtree (smaller), node, right subtree (larger)." },
        { q: "Insert 5, 3, 8, 1 into an empty BST. What is its height (edges on the longest root-to-leaf path)?", answer: 2, why: "5 is the root; 3 and 8 are its children; 1 hangs under 3. The path 5 → 3 → 1 has 2 edges." },
        { q: "In Python's heapq, which item is at index 0?", options: ["The smallest", "The largest", "The newest", "The oldest"], why: "heapq implements a min-heap." },
        { q: "Inserting 1, 2, 3, 4, 5 in that order into a plain BST makes search cost…", options: ["O(n): the tree becomes a chain", "O(1)", "O(log n)", "O(n log n)"], why: "Every key goes right, so the tree is a straight line." },
        { q: "At most how many nodes can a binary tree of height 3 have?", answer: 15, why: "1 + 2 + 4 + 8 = 15, that is 2⁴ − 1." },
      ],
    },
    {
      slug: "graphs-bfs-dfs",
      title: "Graphs: BFS, DFS and shortest paths",
      minutes: 25,
      summary: "Represent networks as graphs, explore them with breadth-first and depth-first search, and meet Dijkstra's algorithm.",
      why: "Maps, social networks, recommendation systems and knowledge graphs for AI are all graphs.",
      ideas: [
        { h: "Vertices and edges", p: "Edges can be directed or undirected, weighted or not. An adjacency list (dict of neighbour lists) suits sparse graphs; a matrix suits dense ones." },
        { h: "Breadth-first search", p: "Explore with a queue, layer by layer. In an unweighted graph it finds the fewest-edges path." },
        { h: "Depth-first search", p: "Go as deep as possible with a stack or recursion. Useful for reachability, cycles and topological order." },
        { h: "Weighted shortest paths", p: "With positive edge weights, Dijkstra's algorithm (a priority queue) finds the cheapest path." },
      ],
      code: {
        title: "Fewest hops between friends",
        src: `from collections import deque

friends = {
    "Asha": ["Ben", "Chen"],
    "Ben": ["Asha", "Dev"],
    "Chen": ["Asha", "Dev"],
    "Dev": ["Ben", "Chen", "Eli"],
    "Eli": ["Dev"],
}

def hops(graph, start, goal):
    queue, dist = deque([start]), {start: 0}
    while queue:
        node = queue.popleft()
        if node == goal:
            return dist[node]
        for nxt in graph[node]:
            if nxt not in dist:
                dist[nxt] = dist[node] + 1
                queue.append(nxt)
    return None

print(hops(friends, "Asha", "Eli"))`,
        output: "3",
      },
      mistakes: [
        "Forgetting to mark visited nodes and looping forever on cycles.",
        "Using BFS for weighted shortest paths.",
        "Building an adjacency matrix for a huge sparse graph.",
      ],
      tryIt: "Change hops() to return the actual path, not just its length.",
      refs: [
        { book: "goodrich-dsa", where: "Ch. 14 Graph Algorithms" },
      ],
      quiz: [
        { q: "BFS explores nodes in order of…", options: ["their distance in edges from the start", "alphabetical order", "edge weight", "random order"], why: "It finishes each layer before the next." },
        { q: "For a sparse graph with many vertices, which representation uses less memory?", options: ["Adjacency list", "Adjacency matrix", "They are always equal", "Neither can store it"], why: "A matrix stores every possible pair, used or not." },
        { q: "In the friends graph above, how many hops from Ben to Chen?", answer: 2, why: "Ben → Asha → Chen (or Ben → Dev → Chen)." },
        { q: "Which algorithm finds cheapest paths when edges have positive weights?", options: ["Dijkstra's algorithm", "Plain BFS", "DFS", "Binary search"], why: "Dijkstra always expands the cheapest known node next, using a priority queue." },
        { q: "An undirected graph has 4 vertices and every pair is connected. How many edges?", answer: 6, why: "4 × 3 ÷ 2 = 6 pairs." },
      ],
    },
  ],
};
