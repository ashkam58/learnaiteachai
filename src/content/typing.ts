/**
 * Short warm-up programs for the typing trainer (ages 8+). Every snippet's output is checked by
 * tests/snippets.test.ts, like the lesson examples.
 */
export interface TypingSnippet {
  id: string;
  title: string;
  level: "starter" | "builder" | "engineer";
  teaches: string;
  code: string;
  output: string;
}

export const TYPING_SNIPPETS: TypingSnippet[] = [
  { id: "hello", title: "Hello, robot", level: "starter", teaches: "print and strings", code: `print("Hello, robot!")`, output: "Hello, robot!" },
  { id: "variables", title: "Name tags", level: "starter", teaches: "variables", code: `name = "Pixel"\nage = 9\nprint(name, "is", age)`, output: "Pixel is 9" },
  { id: "sharing", title: "Sharing apples", level: "starter", teaches: "// and %", code: `apples = 7\nfriends = 2\nprint(apples // friends, apples % friends)`, output: "3 1" },
  { id: "if-else", title: "Did I pass?", level: "starter", teaches: "if / else and indentation", code: `score = 82\nif score >= 50:\n    print("You passed!")\nelse:\n    print("Try again")`, output: "You passed!" },
  { id: "loop", title: "Count the steps", level: "starter", teaches: "for loops", code: `for i in range(1, 4):\n    print("Step", i)`, output: "Step 1\nStep 2\nStep 3" },
  { id: "lists", title: "Fruit basket", level: "builder", teaches: "lists", code: `fruits = ["mango", "kiwi", "apple"]\nfruits.append("banana")\nprint(len(fruits), fruits[0])`, output: "4 mango" },
  { id: "function", title: "Double it", level: "builder", teaches: "functions", code: `def double(x):\n    return x * 2\n\nprint(double(21))`, output: "42" },
  { id: "countdown", title: "Rocket countdown", level: "builder", teaches: "nested indentation", code: `count = 3\nwhile count > 0:\n    if count == 1:\n        print("Lift off!")\n    else:\n        print(count)\n    count -= 1`, output: "3\n2\nLift off!" },
  { id: "dict", title: "Robot parts", level: "builder", teaches: "dictionaries", code: `robot = {"name": "Pixel", "legs": 2}\nrobot["legs"] += 2\nprint(robot["name"], "has", robot["legs"], "legs")`, output: "Pixel has 4 legs" },
  { id: "neuron", title: "One tiny neuron", level: "engineer", teaches: "weighted sums", code: `weights = [0.5, -1.0]\ninputs = [4, 1]\nz = sum(w * x for w, x in zip(weights, inputs))\nprint("fires" if z > 0 else "quiet", z)`, output: "fires 1.0" },
];
