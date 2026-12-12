"""LearnFun code runner.

Runs a learner's code, then the exercise checks, and can record every step for the
step-through view. The browser (Pyodide in a Web Worker) and the test suite load this
same file, so what the tests verify is exactly what learners get.
"""
import base64
import builtins
import io
import json
import sys
import traceback
import types

MAX_STEPS = 500
MAX_OUT = 20000
FILE = "<your code>"


class _StepLimit(Exception):
    pass


def _short(v, n=60):
    if isinstance(v, types.ModuleType):
        return None
    if isinstance(v, (types.FunctionType, types.BuiltinFunctionType)):
        return "function " + getattr(v, "__name__", "?") + "()"
    if isinstance(v, type):
        return "class " + v.__name__
    try:
        r = repr(v)
    except Exception:
        r = "<" + type(v).__name__ + ">"
    r = " ".join(r.split())
    return r if len(r) <= n else r[: n - 1] + "…"


def _no_input(*_a, **_k):
    raise RuntimeError(
        "input() can't ask questions here. Put the value straight into a variable instead, like name = \"Asha\"."
    )


# ---- helpers the exercise checks can use ----

def _eq(actual, expected, what):
    if actual != expected:
        raise AssertionError(what + " should be " + _short(expected, 90) + ", but your code gave " + _short(actual, 90) + ".")


def _close(actual, expected, what, tol=1e-6):
    ok = False
    np = sys.modules.get("numpy")
    try:
        if np is not None and (isinstance(actual, np.ndarray) or isinstance(expected, np.ndarray)):
            a = np.asarray(actual, dtype=float)
            e = np.asarray(expected, dtype=float)
            ok = a.shape == e.shape and bool(np.allclose(a, e, atol=tol, rtol=0))
        elif isinstance(expected, (list, tuple)):
            ok = isinstance(actual, (list, tuple)) and len(actual) == len(expected) and all(
                abs(float(x) - float(y)) <= tol for x, y in zip(actual, expected)
            )
        else:
            ok = abs(float(actual) - float(expected)) <= tol
    except Exception:
        ok = False
    if not ok:
        raise AssertionError(what + " should be about " + _short(expected, 90) + ", but your code gave " + _short(actual, 90) + ".")


def _figures():
    """PNG images of any matplotlib figures the code made (shown under the output)."""
    plt = sys.modules.get("matplotlib.pyplot")
    if plt is None:
        return []
    images = []
    for num in plt.get_fignums()[:3]:
        buf = io.BytesIO()
        plt.figure(num).savefig(buf, format="png", dpi=80, bbox_inches="tight")
        images.append(base64.b64encode(buf.getvalue()).decode("ascii"))
    return images


def lf_run(code, checks_json="[]", trace=False):
    checks = json.loads(checks_json)
    out = io.StringIO()
    ns = {"__name__": "__main__", "__builtins__": builtins}
    steps = []
    res = {"ok": True, "kind": None, "error": None, "line": None, "truncated": False}
    real = (sys.stdout, sys.stderr, builtins.input)
    sys.stdout = sys.stderr = out
    builtins.input = _no_input
    plt = sys.modules.get("matplotlib.pyplot")
    if plt is not None:
        plt.close("all")

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != FILE:
            return None
        if event in ("line", "return"):
            if len(steps) >= MAX_STEPS:
                raise _StepLimit()
            names = {}
            for k, v in frame.f_locals.items():
                if k.startswith("__"):
                    continue
                s = _short(v)
                if s is not None:
                    names[k] = s
            step = {"line": frame.f_lineno, "fn": frame.f_code.co_name, "vars": names, "out": out.getvalue()[-600:]}
            if event == "return":
                step["ret"] = _short(arg)
            steps.append(step)
        return tracer

    checked = []
    images = []
    try:
        try:
            compiled = compile(code, FILE, "exec")
            if trace:
                sys.settrace(tracer)
            try:
                exec(compiled, ns)
            finally:
                sys.settrace(None)
        except _StepLimit:
            res["truncated"] = True
        except SystemExit:
            pass
        except SyntaxError as e:
            res.update(ok=False, kind=type(e).__name__, error=type(e).__name__ + ": " + str(e.msg), line=e.lineno)
        except BaseException as e:  # noqa: BLE001 - learners' code can raise anything
            if isinstance(e, KeyboardInterrupt):
                raise
            tb = traceback.extract_tb(e.__traceback__)
            line = next((f.lineno for f in reversed(tb) if f.filename == FILE), None)
            res.update(ok=False, kind=type(e).__name__, error=type(e).__name__ + ": " + str(e), line=line)
        printed = out.getvalue()
        try:
            images = _figures()
        except Exception:
            images = []
        if res["ok"] and checks and not trace:
            ns["__printed__"] = printed
            ns["_eq"] = _eq
            ns["_close"] = _close
            sys.stdout = sys.stderr = io.StringIO()  # prints made while checking stay hidden
            for c in checks:
                try:
                    exec(compile(c["code"], "<check>", "exec"), ns)
                    checked.append({"label": c["label"], "pass": True})
                except AssertionError as e:
                    checked.append({"label": c["label"], "pass": False, "msg": str(e) or "Not quite yet."})
                except BaseException as e:  # noqa: BLE001
                    if isinstance(e, KeyboardInterrupt):
                        raise
                    checked.append({"label": c["label"], "pass": False, "msg": type(e).__name__ + ": " + str(e)})
    finally:
        sys.stdout, sys.stderr, builtins.input = real
        sys.settrace(None)
    res.update(out=printed[:MAX_OUT], checks=checked, steps=steps if trace else None, images=images)
    return json.dumps(res)
