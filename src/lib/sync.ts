"use client";

/**
 * Sends a signed-in student's answers and results to the server so their teacher can see them.
 * Anonymous learners stay fully local. Failures never interrupt the lesson.
 */
export interface Me {
  name: string;
  role: "admin" | "teacher" | "student";
}

let mePromise: Promise<Me | null> | null = null;
let meAt = 0;

/** Who is signed in. Cached briefly; pass force after navigation (sign-in and sign-out change it). */
export function getMe(force = false): Promise<Me | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (!mePromise || force || Date.now() - meAt > 30_000) {
    meAt = Date.now();
    mePromise = fetch("/api/me", { cache: "no-store", credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => (j?.user as Me | null) ?? null)
      .catch(() => null);
  }
  return mePromise;
}

async function post(body: Record<string, unknown>) {
  const me = await getMe();
  if (me?.role !== "student") return;
  try {
    await fetch("/api/progress", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
      credentials: "same-origin",
    });
  } catch {
    /* offline: progress still lives on this device */
  }
}

const itemFor = (lab: string) => (lab.startsWith("lesson:") ? lab : `lab:${lab}`);

export function syncAttempt(a: {
  lab: string;
  qid: string;
  concept: string;
  correct: boolean;
  tries: number;
  hint: boolean;
  given: string;
  expected: string;
  prompt: string;
  ms: number;
}) {
  void post({ type: "attempt", itemId: itemFor(a.lab), ...a });
}

export function syncItem(itemId: string, score: number, completed: boolean) {
  void post({ type: "item", itemId, score, completed });
}
