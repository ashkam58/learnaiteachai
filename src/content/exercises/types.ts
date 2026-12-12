/** A coding exercise: the learner writes real Python, the checks run it in their browser. */
export interface Exercise {
  /** Slug of the lesson this exercise belongs to. */
  lesson: string;
  title: string;
  /** What to do, in plain words. `backticks` become inline code. */
  task: string;
  /** Code the learner starts from. Must FAIL at least one check (tests enforce this). */
  starter: string;
  /** A working answer. Must PASS every check (tests enforce this). */
  solution: string;
  /**
   * Python run after the learner's code, in the same namespace. Use assert, or the helpers
   * _eq(actual, expected, "what") and _close(actual, expected, "what", tol). __printed__ holds the output.
   * Use inputs the task never mentions, so hard-coding an answer can't pass.
   */
  checks: { label: string; code: string }[];
  hints: string[];
}

/** String.raw keeps Python's backslashes; trims the first newline so code can start on its own line. */
export const py = (s: TemplateStringsArray, ...v: unknown[]) => String.raw(s, ...v).replace(/^\n/, "").replace(/\s+$/, "") + "\n";
