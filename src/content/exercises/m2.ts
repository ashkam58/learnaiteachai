import { py, type Exercise } from "./types";

export const M2: Exercise[] = [
  {
    lesson: "big-o-analysis",
    title: "From O(n²) to O(n)",
    task: "This `has_duplicate(items)` is correct but checks every pair: O(n²). Rewrite it to be O(n) so it handles 5,000 items in a blink.",
    starter: py`
def has_duplicate(items):
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            if items[i] == items[j]:
                return True
    return False

print(has_duplicate([3, 1, 4, 1, 5]))
`,
    solution: py`
def has_duplicate(items):
    seen = set()
    for x in items:
        if x in seen:
            return True
        seen.add(x)
    return False

print(has_duplicate([3, 1, 4, 1, 5]))
`,
    checks: [
      { label: "Finds a duplicate", code: py`_eq(has_duplicate([9, 2, 7, 2]), True, "has_duplicate([9, 2, 7, 2])")` },
      { label: "No duplicate → False", code: py`_eq(has_duplicate([1, 2, 3]), False, "has_duplicate([1, 2, 3])")` },
      { label: "Fast on 5,000 different items", code: py`import time
t = time.perf_counter()
r = has_duplicate(list(range(5000)))
took = time.perf_counter() - t
_eq(r, False, "has_duplicate(range(5000))")
assert took < 0.2, f"Took {took:.2f} s. A set answers 'have I seen this?' in one step: no loop inside a loop."` },
    ],
    hints: ["Keep a `set` of the items you've already seen.", "`x in seen` on a set is O(1) on average, so one pass over the list is O(n)."],
  },
  {
    lesson: "stacks-queues-deques",
    title: "Bracket checker",
    task: "Finish `balanced(s)`: return True if every `(`, `[` and `{` is closed by the matching bracket in the right order. Use a list as a stack.",
    starter: py`
def balanced(s):
    stack = []
    pairs = {")": "(", "]": "[", "}": "{"}
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            stack.pop()
    return True

print(balanced("([]{})"), balanced("(]"))
`,
    solution: py`
def balanced(s):
    stack = []
    pairs = {")": "(", "]": "[", "}": "{"}
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack

print(balanced("([]{})"), balanced("(]"))
`,
    checks: [
      { label: "Nested brackets are fine", code: py`_eq(balanced("{[()()]}"), True, 'balanced("{[()()]}")')` },
      { label: "Wrong partner is caught", code: py`_eq(balanced("(]"), False, 'balanced("(]")')` },
      { label: "Leftover opener is caught", code: py`_eq(balanced("(("), False, 'balanced("((")')` },
      { label: "Closer with nothing open is caught", code: py`_eq(balanced("())"), False, 'balanced("())")')` },
    ],
    hints: ["When you meet a closer, the top of the stack must be its partner: compare `stack.pop()` with `pairs[ch]`.", "At the end the stack must be empty: `return not stack`. And popping an empty stack means a closer had no opener."],
  },
  {
    lesson: "linked-lists",
    title: "Reverse a linked list",
    task: "Finish `reverse(head)`: turn 1 → 2 → 3 into 3 → 2 → 1 by re-pointing each node's `next`, and return the new head. `to_list` is there to help you print.",
    starter: py`
class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next

def to_list(head):
    out = []
    while head:
        out.append(head.value)
        head = head.next
    return out

def reverse(head):
    return head  # TODO: re-point the arrows

head = Node(1, Node(2, Node(3)))
print(to_list(reverse(head)))
`,
    solution: py`
class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next

def to_list(head):
    out = []
    while head:
        out.append(head.value)
        head = head.next
    return out

def reverse(head):
    prev = None
    while head:
        nxt = head.next
        head.next = prev
        prev = head
        head = nxt
    return prev

head = Node(1, Node(2, Node(3)))
print(to_list(reverse(head)))
`,
    checks: [
      { label: "1 → 2 → 3 becomes 3 → 2 → 1", code: py`_eq(to_list(reverse(Node(1, Node(2, Node(3))))), [3, 2, 1], "reverse of 1→2→3")` },
      { label: "Works on 5 nodes", code: py`h = None
for v in [5, 4, 3, 2, 1]:
    h = Node(v, h)
_eq(to_list(reverse(h)), [5, 4, 3, 2, 1], "reverse of 1→2→3→4→5")` },
      { label: "Empty list stays empty", code: py`_eq(reverse(None), None, "reverse(None)")` },
    ],
    hints: ["Walk the list with three names: `prev`, `head` and `nxt` (the node after head).", "Save `nxt = head.next` BEFORE you change `head.next = prev`, or you lose the rest of the list."],
  },
  {
    lesson: "recursion",
    title: "Flatten the boxes",
    task: "Finish the recursive `flatten(items)`: lists can hold numbers or more lists, any depth. Return one flat list, in order. `[1, [2, [3, 4]], 5]` → `[1, 2, 3, 4, 5]`.",
    starter: py`
def flatten(items):
    out = []
    for x in items:
        out.append(x)   # but what if x is itself a list?
    return out

print(flatten([1, [2, [3, 4]], 5]))
`,
    solution: py`
def flatten(items):
    out = []
    for x in items:
        if isinstance(x, list):
            out.extend(flatten(x))
        else:
            out.append(x)
    return out

print(flatten([1, [2, [3, 4]], 5]))
`,
    checks: [
      { label: "Two levels deep", code: py`_eq(flatten([1, [2, [3, 4]], 5]), [1, 2, 3, 4, 5], "flatten([1, [2, [3, 4]], 5])")` },
      { label: "Very deep", code: py`_eq(flatten([[[[[7]]]], 8]), [7, 8], "flatten([[[[[7]]]], 8])")` },
      { label: "Empty lists vanish", code: py`_eq(flatten([[], [1, []], []]), [1], "flatten([[], [1, []], []])")` },
    ],
    hints: ["Base case: a plain number just gets appended.", "Recursive case: if `isinstance(x, list)`, flatten x and `extend` the result."],
  },
  {
    lesson: "dynamic-programming",
    title: "Staircase, fast",
    task: "You can climb 1 or 2 steps at a time. `climb_ways(n)` counts the different ways to reach step n. This version is right but re-solves the same sub-problems millions of times. Make it fast with a memo or a loop.",
    starter: py`
def climb_ways(n):
    if n <= 1:
        return 1
    return climb_ways(n - 1) + climb_ways(n - 2)

print(climb_ways(10))
`,
    solution: py`
def climb_ways(n):
    a, b = 1, 1          # ways to reach step 0 and step 1
    for _ in range(n - 1):
        a, b = b, a + b
    return b if n >= 1 else 1

print(climb_ways(10))
`,
    checks: [
      { label: "Small cases are right", code: py`_eq([climb_ways(i) for i in range(1, 7)], [1, 2, 3, 5, 8, 13], "climb_ways(1..6)")` },
      { label: "Step 30 in under 0.05 s", code: py`import time
t = time.perf_counter()
r = climb_ways(30)
took = time.perf_counter() - t
_eq(r, 1346269, "climb_ways(30)")
assert took < 0.05, f"Took {took:.2f} s. Store answers you've already worked out instead of recomputing them."` },
      { label: "Step 80 (only once it's fast)", code: py`import time
t = time.perf_counter(); climb_ways(27)
if time.perf_counter() - t > 0.005:
    raise AssertionError("Skipped: make it fast first, or step 80 would take years.")
_eq(climb_ways(80), 37889062373143906, "climb_ways(80)")` },
    ],
    hints: ["To reach step n you came from step n-1 or n-2, so ways(n) = ways(n-1) + ways(n-2).", "Walk upwards from the bottom keeping just the last two answers, or put `@functools.lru_cache` above the function."],
  },
  {
    lesson: "searching-and-hashing",
    title: "Binary search",
    task: "Finish `binary_search(items, target)` for a sorted list: return the index of target, or -1. It must find a target among a million items in about 20 to 40 looks, not hundreds of thousands.",
    starter: py`
def binary_search(items, target):
    for i in range(len(items)):
        if items[i] == target:
            return i
    return -1

print(binary_search([2, 5, 8, 12, 16], 12))
`,
    solution: py`
def binary_search(items, target):
    lo, hi = 0, len(items) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

print(binary_search([2, 5, 8, 12, 16], 12))
`,
    checks: [
      { label: "Finds items and misses", code: py`xs = [1, 3, 5, 7, 9, 11]
_eq([binary_search(xs, v) for v in (1, 7, 11)], [0, 3, 5], "positions of 1, 7, 11")
_eq(binary_search(xs, 4), -1, "binary_search(xs, 4)")` },
      { label: "Under 50 looks in a million", code: py`class Counting(list):
    looks = 0
    def __getitem__(self, i):
        Counting.looks += 1
        return list.__getitem__(self, i)
    def __iter__(self):
        raise AssertionError("Don't loop over every item: jump to the middle instead.")
    def index(self, *a):
        raise AssertionError(".index() checks items one by one. Write the halving yourself.")
    def __contains__(self, x):
        raise AssertionError("'in' checks items one by one. Write the halving yourself.")
big = Counting(range(0, 2_000_000, 2))
Counting.looks = 0
_eq(binary_search(big, 1_234_568), 617_284, "binary_search(big, 1234568)")
assert Counting.looks <= 50, f"Used {Counting.looks} looks. Halve the search range each time."` },
    ],
    hints: ["Keep two edges, `lo` and `hi`. Look at the middle `mid = (lo + hi) // 2`.", "If `items[mid] < target`, everything left of mid is too small: move `lo = mid + 1`. Otherwise move `hi = mid - 1`."],
  },
  {
    lesson: "sorting-algorithms",
    title: "Merge sort",
    task: "`merge(a, b)` should combine two sorted lists into one sorted list in a single pass. Finish it; `merge_sort` uses it to sort anything.",
    starter: py`
def merge(a, b):
    out = []
    # TODO: take the smaller front item each time
    return out

def merge_sort(xs):
    if len(xs) <= 1:
        return xs
    mid = len(xs) // 2
    return merge(merge_sort(xs[:mid]), merge_sort(xs[mid:]))

print(merge_sort([5, 2, 9, 1, 5, 6]))
`,
    solution: py`
def merge(a, b):
    out = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    out.extend(a[i:])
    out.extend(b[j:])
    return out

def merge_sort(xs):
    if len(xs) <= 1:
        return xs
    mid = len(xs) // 2
    return merge(merge_sort(xs[:mid]), merge_sort(xs[mid:]))

print(merge_sort([5, 2, 9, 1, 5, 6]))
`,
    checks: [
      { label: "merge two sorted lists", code: py`_eq(merge([1, 4, 9], [2, 3, 10, 11]), [1, 2, 3, 4, 9, 10, 11], "merge([1, 4, 9], [2, 3, 10, 11])")` },
      { label: "merge with an empty side", code: py`_eq(merge([], [3, 4]), [3, 4], "merge([], [3, 4])")` },
      { label: "merge_sort sorts a shuffled list", code: py`import random
rng = random.Random(7)
xs = [rng.randint(-50, 50) for _ in range(200)]
_eq(merge_sort(xs), sorted(xs), "merge_sort of 200 random numbers")` },
    ],
    hints: ["Use two positions, `i` in a and `j` in b. Append the smaller of `a[i]` and `b[j]` and move that position on.", "When one list runs out, the rest of the other is already sorted: `out.extend(a[i:])` and `out.extend(b[j:])`."],
  },
  {
    lesson: "trees-and-heaps",
    title: "Binary search tree",
    task: "Finish `insert(root, value)` so smaller values go left and bigger (or equal) go right, returning the root. `inorder` then reads the tree back in sorted order.",
    starter: py`
class Node:
    def __init__(self, value):
        self.value = value
        self.left = None
        self.right = None

def insert(root, value):
    if root is None:
        return Node(value)
    # TODO: go left or right
    return root

def inorder(root):
    if root is None:
        return []
    return inorder(root.left) + [root.value] + inorder(root.right)

root = None
for v in [8, 3, 10, 1, 6]:
    root = insert(root, v)
print(inorder(root))
`,
    solution: py`
class Node:
    def __init__(self, value):
        self.value = value
        self.left = None
        self.right = None

def insert(root, value):
    if root is None:
        return Node(value)
    if value < root.value:
        root.left = insert(root.left, value)
    else:
        root.right = insert(root.right, value)
    return root

def inorder(root):
    if root is None:
        return []
    return inorder(root.left) + [root.value] + inorder(root.right)

root = None
for v in [8, 3, 10, 1, 6]:
    root = insert(root, v)
print(inorder(root))
`,
    checks: [
      { label: "In-order walk is sorted", code: py`r = None
for v in [50, 30, 70, 20, 40, 60, 80, 35]:
    r = insert(r, v)
_eq(inorder(r), [20, 30, 35, 40, 50, 60, 70, 80], "inorder after inserting 8 values")` },
      { label: "Smaller goes left", code: py`r = insert(insert(None, 10), 4)
assert r.left is not None and r.left.value == 4, "4 is smaller than 10, so it belongs in root.left"` },
      { label: "Keeps duplicates", code: py`r = None
for v in [5, 5, 2]:
    r = insert(r, v)
_eq(inorder(r), [2, 5, 5], "inorder after inserting 5, 5, 2")` },
    ],
    hints: ["Compare `value < root.value`: if yes, the value belongs somewhere in the left subtree.", "Recursion does the walking: `root.left = insert(root.left, value)`."],
  },
  {
    lesson: "graphs-bfs-dfs",
    title: "Fewest hops (BFS)",
    task: "`hops(graph, start, goal)` should give the fewest edges from start to goal, or -1 if it can't be reached. This version explores depth-first, so it can stumble on a long route first. Make it breadth-first. `graph` maps each node to a list of neighbours.",
    starter: py`
def hops(graph, start, goal):
    stack = [(start, 0)]
    seen = {start}
    while stack:
        node, d = stack.pop()      # takes the NEWEST item: that's depth-first
        if node == goal:
            return d
        for nxt in graph.get(node, []):
            if nxt not in seen:
                seen.add(nxt)
                stack.append((nxt, d + 1))
    return -1

city = {"A": ["B", "C"], "B": ["D"], "C": ["E"], "E": ["D"], "D": []}
print(hops(city, "A", "D"))
`,
    solution: py`
from collections import deque

def hops(graph, start, goal):
    queue = deque([(start, 0)])
    seen = {start}
    while queue:
        node, d = queue.popleft()
        if node == goal:
            return d
        for nxt in graph.get(node, []):
            if nxt not in seen:
                seen.add(nxt)
                queue.append((nxt, d + 1))
    return -1

city = {"A": ["B", "C"], "B": ["D"], "C": ["E"], "E": ["D"], "D": []}
print(hops(city, "A", "D"))
`,
    checks: [
      { label: "A to D is 2 hops, not 3", code: py`_eq(hops({"A": ["B", "C"], "B": ["D"], "C": ["E"], "E": ["D"], "D": []}, "A", "D"), 2, "hops A→D")` },
      { label: "Unreachable gives -1", code: py`_eq(hops({"A": ["B"], "B": [], "C": []}, "A", "C"), -1, "hops A→C")` },
      { label: "Survives loops in the graph", code: py`ring = {1: [2], 2: [3], 3: [1, 4], 4: [], 9: []}
_eq(hops(ring, 1, 4), 3, "hops 1→4 in a ring")
_eq(hops(ring, 1, 9), -1, "hops 1→9 (no road)")` },
    ],
    hints: ["A queue takes the OLDEST item first, so you finish every 1-hop node before any 2-hop node. Use `collections.deque` and `popleft()`.", "Keep the `seen` set: without it, a loop like 1→2→3→1 sends the search round forever."],
  },
  {
    lesson: "shortest-paths",
    title: "Dijkstra's map",
    task: "Finish `dijkstra(graph, start)`: return a dict of the shortest distance from start to every reachable node. `graph[a][b]` is the road length from a to b. Use `heapq` to always expand the closest node next.",
    starter: py`
import heapq

def dijkstra(graph, start):
    dist = {start: 0}
    heap = [(0, start)]
    while heap:
        d, node = heapq.heappop(heap)
        for nxt, w in graph[node].items():
            if nxt not in dist:
                dist[nxt] = d + w          # first found isn't always shortest!
                heapq.heappush(heap, (d + w, nxt))
    return dist

roads = {"A": {"B": 5, "C": 1}, "C": {"B": 2}, "B": {}}
print(dijkstra(roads, "A"))
`,
    solution: py`
import heapq

def dijkstra(graph, start):
    dist = {start: 0}
    heap = [(0, start)]
    while heap:
        d, node = heapq.heappop(heap)
        if d > dist[node]:
            continue  # an older, longer route
        for nxt, w in graph.get(node, {}).items():
            nd = d + w
            if nd < dist.get(nxt, float("inf")):
                dist[nxt] = nd
                heapq.heappush(heap, (nd, nxt))
    return dist

roads = {"A": {"B": 5, "C": 1}, "C": {"B": 2}, "B": {}}
print(dijkstra(roads, "A"))
`,
    checks: [
      { label: "Takes the detour when it's shorter", code: py`_eq(dijkstra({"A": {"B": 5, "C": 1}, "C": {"B": 2}, "B": {}}, "A"), {"A": 0, "C": 1, "B": 3}, "dijkstra from A")` },
      { label: "A bigger map", code: py`g = {"S": {"A": 7, "B": 2}, "B": {"A": 3, "C": 8}, "A": {"C": 1}, "C": {"D": 2}, "D": {}}
_eq(dijkstra(g, "S"), {"S": 0, "B": 2, "A": 5, "C": 6, "D": 8}, "dijkstra from S")` },
      { label: "Unreachable nodes are left out", code: py`r = dijkstra({"X": {"Y": 1}, "Y": {}, "Z": {"X": 1}}, "X")
assert "Z" not in r, "Z can't be reached from X, so it shouldn't be in the answer"` },
    ],
    hints: ["Update a distance whenever you find a SHORTER one: `if nd < dist.get(nxt, float('inf'))`.", "The heap can hold old, longer entries for a node. Skip them: `if d > dist[node]: continue`."],
  },
];
