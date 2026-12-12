/*
 * LearnFun Python runner.
 * Pyodide (real CPython compiled to WebAssembly) runs inside this worker, so a learner's
 * code never leaves their browser and an endless loop can't freeze the page: the page
 * simply stops this worker and starts a fresh one.
 */
// Started as a module worker ({ type: "module" }): module imports from the CDN work in every
// current browser, including embedded browsers that block classic importScripts().
const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";
const HEAVY = /^\s*(?:import|from)\s+(numpy|pandas|sklearn|matplotlib|scipy)\b/m;
let ready = null;

function boot() {
  if (!ready) {
    ready = (async () => {
      self.postMessage({ type: "status", text: "Starting Python in your browser (first time only)…" });
      const { loadPyodide } = await import(PYODIDE_URL + "pyodide.mjs");
      const py = await loadPyodide({ indexURL: PYODIDE_URL });
      const harness = await (await fetch("/py/harness.py")).text();
      py.runPython("import os\nos.environ['MPLBACKEND'] = 'agg'");
      py.runPython(harness);
      return py;
    })();
    ready.catch(() => {
      ready = null;
    });
  }
  return ready;
}

self.onmessage = async (e) => {
  const msg = e.data || {};
  if (msg.type === "boot") {
    try {
      await boot();
      self.postMessage({ type: "booted" });
    } catch {
      /* the next run reports the error */
    }
    return;
  }
  const { id, code, checks = [], trace = false } = msg;
  try {
    const py = await boot();
    const all = code + "\n" + checks.map((c) => c.code).join("\n");
    if (HEAVY.test(all)) self.postMessage({ type: "status", id, text: "Loading data-science libraries (first time only)…" });
    await py.loadPackagesFromImports(all);
    self.postMessage({ type: "started", id });
    const run = py.globals.get("lf_run");
    const json = run(code, JSON.stringify(checks), trace);
    run.destroy();
    self.postMessage({ type: "result", id, result: JSON.parse(json) });
  } catch (err) {
    self.postMessage({
      type: "result",
      id,
      result: {
        ok: false,
        kind: "RunnerError",
        error: "Python couldn't start: " + String((err && err.message) || err).slice(0, 300),
        line: null,
        out: "",
        checks: [],
        steps: null,
        images: [],
      },
    });
  }
};
