"use client";

/** Talks to the Python worker in public/py/worker.js (Pyodide, runs fully in the browser). */

export interface PyCheck {
  label: string;
  code: string;
}
export interface PyCheckResult {
  label: string;
  pass: boolean;
  msg?: string;
}
export interface PyStep {
  line: number;
  fn: string;
  vars: Record<string, string>;
  out: string;
  ret?: string;
}
export interface PyResult {
  ok: boolean;
  kind: string | null;
  error: string | null;
  line: number | null;
  out: string;
  checks: PyCheckResult[];
  steps: PyStep[] | null;
  images: string[];
  truncated?: boolean;
  timedOut?: boolean;
}

type Pending = { resolve: (r: PyResult) => void; onStatus?: (s: string) => void; timeoutMs: number; timer?: number };

let worker: Worker | null = null;
let seq = 0;
const pending = new Map<number, Pending>();

function fail(error: string, kind: string, timedOut = false): PyResult {
  return { ok: false, kind, error, line: null, out: "", checks: [], steps: null, images: [], timedOut };
}

function getWorker(): Worker {
  if (worker) return worker;
  const w = new Worker("/py/worker.js", { type: "module" });
  w.onmessage = (e: MessageEvent) => {
    const m = e.data as { type: string; id?: number; text?: string; result?: PyResult };
    const p = m.id !== undefined ? pending.get(m.id) : undefined;
    if (m.type === "status") {
      if (p) p.onStatus?.(m.text ?? "");
      else pending.forEach((x) => x.onStatus?.(m.text ?? ""));
    } else if (m.type === "started" && p) {
      p.onStatus?.("Running…");
      // the clock starts only once Python and its libraries are loaded
      p.timer = window.setTimeout(() => {
        w.terminate();
        if (worker === w) worker = null;
        pending.delete(m.id!);
        p.resolve(fail(`Your code ran for more than ${Math.round(p.timeoutMs / 1000)} seconds, so we stopped it. Is there a loop that never ends, or a loop inside a loop on a big list?`, "Timeout", true));
        // anything else queued on the dead worker can't finish either
        pending.forEach((other, id) => {
          pending.delete(id);
          other.resolve(fail("Python was restarted. Please run again.", "Restarted"));
        });
      }, p.timeoutMs);
    } else if (m.type === "result" && p) {
      if (p.timer) clearTimeout(p.timer);
      pending.delete(m.id!);
      p.resolve(m.result!);
    }
  };
  w.onerror = () => {
    pending.forEach((p, id) => {
      if (p.timer) clearTimeout(p.timer);
      pending.delete(id);
      p.resolve(fail("Python couldn't start. Check your internet connection and try again.", "RunnerError"));
    });
    w.terminate();
    if (worker === w) worker = null;
  };
  worker = w;
  return w;
}

/** Start downloading Python early (e.g. when the learner clicks into the editor). */
export function warmPython() {
  if (typeof Worker === "undefined") return;
  getWorker().postMessage({ type: "boot" });
}

export function runPython(
  code: string,
  opts: { checks?: PyCheck[]; trace?: boolean; timeoutMs?: number; onStatus?: (s: string) => void } = {},
): Promise<PyResult> {
  if (typeof Worker === "undefined") return Promise.resolve(fail("This browser can't run Python. Try Chrome, Edge, Firefox or Safari.", "RunnerError"));
  const id = ++seq;
  return new Promise((resolve) => {
    pending.set(id, { resolve, onStatus: opts.onStatus, timeoutMs: opts.timeoutMs ?? 12_000 });
    getWorker().postMessage({ id, code, checks: opts.checks ?? [], trace: !!opts.trace });
  });
}

/** Plain-language help for the error types beginners meet most. */
export const FRIENDLY_ERRORS: Record<string, string> = {
  NameError: "Python doesn't know that name. Check the spelling, and make sure the variable is created before this line.",
  IndentationError: "The spaces at the start of a line don't line up. Lines inside a block (after a colon) need 4 more spaces than the line with the colon.",
  TabError: "Tabs and spaces are mixed. Use 4 spaces for each level.",
  SyntaxError: "Python couldn't read this line. Look for a missing colon, bracket or quote, often at the end of the line before.",
  TypeError: "Two things don't fit together, like adding a number to text, or calling a function with the wrong number of values.",
  IndexError: "You asked for a position that isn't there. Positions start at 0, and the last one is len(x) - 1.",
  KeyError: "That key isn't in the dictionary. Check the spelling, or use .get(key, default).",
  ZeroDivisionError: "You divided by zero. Check the number you divide by first.",
  AttributeError: "That object doesn't have that method or attribute. Check the spelling, and what type the object is.",
  ValueError: "The type is right but the value isn't, for example int(\"abc\").",
  RecursionError: "The function kept calling itself and never stopped. Does it have a base case that returns without calling itself?",
  ModuleNotFoundError: "That library isn't available here. You can use numpy, pandas, scikit-learn and matplotlib.",
  UnboundLocalError: "You used a variable inside a function before giving it a value there.",
  RuntimeError: "Something went wrong while running. Read the message above for the reason.",
};
