"use client";

import { useActionState, useEffect, useState } from "react";
import { submitAction, type AskState } from "@/server/submissions";
import { ASK_KINDS, type AskKind } from "@/content/ask";
import { Field, inputStyle } from "./portal/Forms";

const initial: AskState = {};

export function AskForm({
  lessons,
  defaultLesson,
  defaultKind,
  signedInName,
}: {
  lessons: { slug: string; title: string; module: string }[];
  defaultLesson?: string;
  defaultKind?: AskKind;
  signedInName?: string;
}) {
  const [state, action, pending] = useActionState(submitAction, initial);
  const [kind, setKind] = useState<AskKind>(defaultKind ?? "question");
  const [contact, setContact] = useState("");
  const [t, setT] = useState(0);
  useEffect(() => setT(Date.now()), []);

  if (state.ok) {
    return (
      <div className="panel panel-mint" role="status">
        <p style={{ margin: 0, fontWeight: 800, fontSize: "1.2rem" }}>✓ Sent</p>
        <p style={{ marginBottom: 0 }}>{state.ok}</p>
      </div>
    );
  }

  return (
    <form action={action} className="stack" style={{ maxWidth: 640 }}>
      <input type="hidden" name="t" value={t} />
      {/* honeypot: hidden from people, tempting to bots */}
      <div aria-hidden style={{ position: "absolute", left: -9999, width: 1, height: 1, overflow: "hidden" }}>
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <fieldset className="ask-kinds">
        <legend style={{ fontWeight: 800 }}>What are you sending?</legend>
        {ASK_KINDS.map((k) => (
          <label key={k.id} className={`ask-kind${kind === k.id ? " is-on" : ""}`}>
            <input type="radio" name="kind" value={k.id} checked={kind === k.id} onChange={() => setKind(k.id)} />
            <span aria-hidden>{k.emoji}</span> {k.label}
          </label>
        ))}
      </fieldset>

      <div className="grid grid-2" style={{ gap: 12 }}>
        <Field label="Your name" hint={signedInName ? "You're signed in, so your teacher will see it's you." : "A first name is enough."}>
          <input name="name" required maxLength={80} defaultValue={signedInName ?? ""} style={inputStyle} autoComplete="given-name" />
        </Field>
        <Field label="I am a…">
          <select name="role" defaultValue={signedInName ? "student" : ""} style={inputStyle}>
            <option value="">Choose (optional)</option>
            <option value="student">Student</option>
            <option value="parent">Parent</option>
            <option value="teacher">Teacher</option>
            <option value="other">Other</option>
          </select>
        </Field>
      </div>

      {kind !== "enquiry" && (
        <Field label="Which lesson? (optional)">
          <select name="lesson" defaultValue={defaultLesson ?? ""} style={inputStyle}>
            <option value="">Not about one lesson</option>
            {lessons.map((l) => (
              <option key={l.slug} value={l.slug}>
                {l.module}: {l.title}
              </option>
            ))}
          </select>
        </Field>
      )}

      {(kind === "project" || kind === "question") && (
        <Field label={kind === "project" ? "Link to your work" : "Link (optional)"} hint="GitHub, Google Colab, Replit or a shared Drive file. Must start with https://">
          <input name="link" type="url" inputMode="url" maxLength={400} placeholder="https://" style={inputStyle} />
        </Field>
      )}

      <Field
        label={kind === "project" ? "What did you make, and what should we look at?" : kind === "enquiry" ? "Who are the classes for? Age, level and best days." : kind === "feedback" ? "What happened, and on which page?" : "Your question"}
        hint="Paste your code or the error message if you have one."
      >
        <textarea name="message" required minLength={10} maxLength={4000} rows={7} style={{ ...inputStyle, minHeight: 160, padding: 12, fontFamily: "inherit" }} />
      </Field>

      <Field
        label={kind === "enquiry" ? "Email or WhatsApp number" : "Email or WhatsApp number (optional, for a reply)"}
        hint="Under 18? Ask a parent before sharing a phone number or email."
      >
        <input name="contact" maxLength={120} required={kind === "enquiry"} value={contact} onChange={(e) => setContact(e.target.value)} style={inputStyle} autoComplete="email" />
      </Field>
      {contact && (
        <label className="row" style={{ alignItems: "flex-start", gap: 8, fontWeight: 600 }}>
          <input type="checkbox" name="consent" required style={{ width: 22, height: 22, marginTop: 2 }} />
          <span>LearnFun may use this contact only to reply to this message. We don&apos;t add it to any mailing list.</span>
        </label>
      )}

      {state.error && (
        <p className="feedback try" role="alert" style={{ margin: 0 }}>
          {state.error}
        </p>
      )}
      <button type="submit" className="btn btn-blue btn-lg" disabled={pending}>
        {pending ? "Sending…" : "Send to a teacher"}
      </button>
    </form>
  );
}
