"use client";

import { useActionState, useEffect, useState } from "react";
import {
  changePasswordAction,
  createBatchAction,
  createStudentAction,
  createTeacherAction,
  loginAction,
  resetStudentPasswordAction,
  setupAction,
  type FormState,
} from "@/server/actions";
import { TIMEZONES, WEEKDAYS } from "@/lib/timezones";

const initial: FormState = {};

export const inputStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  minHeight: 48,
  font: "inherit",
  padding: "0 12px",
  border: "var(--border)",
  borderRadius: 12,
  background: "var(--card)",
  marginTop: 4,
};

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label style={{ display: "block", fontWeight: 700 }}>
      {label}
      {children}
      {hint && <span className="muted" style={{ display: "block", fontWeight: 500, fontSize: "0.88rem", marginTop: 4 }}>{hint}</span>}
    </label>
  );
}

function Status({ state }: { state: FormState }) {
  if (state.error) return <p className="feedback try" role="alert">{state.error}</p>;
  if (state.ok && !state.created) return <p className="feedback good" role="status">{state.ok}</p>;
  return null;
}

/** Shows freshly created login details once, with a copy button. */
export function Credentials({ created, note }: { created: NonNullable<FormState["created"]>; note?: string }) {
  const [copied, setCopied] = useState(false);
  const text = `LearnFun AI Lab login for ${created.name}\nWebsite: ${typeof window !== "undefined" ? window.location.origin : ""}/login\nUsername: ${created.username}\nPassword: ${created.password}`;
  return (
    <div className="feedback good" role="status">
      <strong>{note ?? "Saved. Share these login details now: the password is not shown again."}</strong>
      <pre className="q-code" style={{ margin: "10px 0" }}>{text}</pre>
      <button
        type="button"
        className="btn btn-sm"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
          } catch {
            setCopied(false);
          }
        }}
      >
        {copied ? "Copied ✓" : "Copy login details"}
      </button>
    </div>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(loginAction, initial);
  return (
    <form action={action} className="stack" style={{ maxWidth: 420 }}>
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="Username">
        <input name="username" autoComplete="username" required style={inputStyle} autoCapitalize="none" spellCheck={false} />
      </Field>
      <Field label="Password">
        <input name="password" type="password" autoComplete="current-password" required style={inputStyle} />
      </Field>
      <Status state={state} />
      <button type="submit" className="btn btn-blue btn-lg" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

export function SetupForm() {
  const [state, action, pending] = useActionState(setupAction, initial);
  return (
    <form action={action} className="stack" style={{ maxWidth: 460 }}>
      <Field label="Setup key" hint="The value of ADMIN_SETUP_KEY on your server.">
        <input name="key" type="password" required style={inputStyle} autoComplete="off" />
      </Field>
      <Field label="Your name">
        <input name="name" required style={inputStyle} autoComplete="name" />
      </Field>
      <Field label="Username" hint="Lowercase letters, numbers, dots or dashes.">
        <input name="username" required style={inputStyle} autoCapitalize="none" autoComplete="username" />
      </Field>
      <Field label="Password" hint="At least 10 characters.">
        <input name="password" type="password" required minLength={10} style={inputStyle} autoComplete="new-password" />
      </Field>
      <Status state={state} />
      <button type="submit" className="btn btn-blue btn-lg" disabled={pending}>
        {pending ? "Creating…" : "Create admin account"}
      </button>
    </form>
  );
}

const suggestUsername = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "")
    .slice(0, 24);

export function AddStudentForm({ tracks, batches }: { tracks: { id: string; title: string; ages: string }[]; batches: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState(createStudentAction, initial);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [touched, setTouched] = useState(false);
  const [tz, setTz] = useState("UTC");
  useEffect(() => {
    const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (TIMEZONES.includes(local)) setTz(local);
  }, []);
  useEffect(() => {
    if (state.created) {
      setName("");
      setUsername("");
      setTouched(false);
    }
  }, [state]);

  return (
    <form action={action} className="stack">
      <div className="grid grid-2" style={{ gap: 14 }}>
        <Field label="Student name">
          <input
            name="name"
            required
            style={inputStyle}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!touched) setUsername(suggestUsername(e.target.value));
            }}
          />
        </Field>
        <Field label="Username" hint="They sign in with this. Suggested from the name.">
          <input
            name="username"
            required
            style={inputStyle}
            value={username}
            autoCapitalize="none"
            spellCheck={false}
            onChange={(e) => {
              setTouched(true);
              setUsername(e.target.value.toLowerCase());
            }}
          />
        </Field>
        <Field label="Curriculum track">
          <select name="track" required style={inputStyle} defaultValue="ai-explorers">
            {tracks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title} ({t.ages})
              </option>
            ))}
          </select>
        </Field>
        <Field label="Age group">
          <select name="age_group" style={inputStyle} defaultValue="8-12">
            <option value="8-12">8–12</option>
            <option value="13-17">13–17</option>
            <option value="18+">18+</option>
          </select>
        </Field>
        <Field label="Time zone">
          <select name="timezone" style={inputStyle} value={tz} onChange={(e) => setTz(e.target.value)}>
            {TIMEZONES.map((t) => (
              <option key={t} value={t}>{t.replace("_", " ")}</option>
            ))}
          </select>
        </Field>
        <Field label="Country (optional)">
          <input name="country" style={inputStyle} />
        </Field>
        <Field label="Parent / guardian (optional)">
          <input name="guardian_name" style={inputStyle} />
        </Field>
        <Field label="Parent contact (optional)" hint="Phone or email, for your records only.">
          <input name="guardian_contact" style={inputStyle} />
        </Field>
        {batches.length > 0 && (
          <Field label="Add to live batch (optional)">
            <select name="batch" style={inputStyle} defaultValue="">
              <option value="">No batch yet</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </Field>
        )}
        <Field label="Password (optional)" hint="Leave blank to generate an easy-to-read one.">
          <input name="password" style={inputStyle} autoComplete="new-password" />
        </Field>
      </div>
      <Field label="Notes (optional)">
        <textarea name="notes" rows={2} style={{ ...inputStyle, padding: 10 }} />
      </Field>
      <Status state={state} />
      {state.created && <Credentials created={state.created} />}
      <button type="submit" className="btn btn-blue" disabled={pending}>
        {pending ? "Adding…" : "Add student"}
      </button>
    </form>
  );
}

export function ResetPasswordForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState(resetStudentPasswordAction, initial);
  return (
    <form action={action} className="stack">
      <input type="hidden" name="id" value={id} />
      {state.error && <p className="feedback try">{state.error}</p>}
      {state.created && <Credentials created={state.created} note={state.ok} />}
      <button type="submit" className="btn btn-sm" disabled={pending}>
        {pending ? "Resetting…" : "Reset password"}
      </button>
    </form>
  );
}

export function CreateBatchForm({ tracks }: { tracks: { id: string; title: string }[] }) {
  const [state, action, pending] = useActionState(createBatchAction, initial);
  const [tz, setTz] = useState("UTC");
  useEffect(() => {
    const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (TIMEZONES.includes(local)) setTz(local);
  }, []);
  return (
    <form action={action} className="stack">
      <div className="grid grid-2" style={{ gap: 14 }}>
        <Field label="Batch name">
          <input name="name" required placeholder="Saturday Explorers (US Pacific)" style={inputStyle} />
        </Field>
        <Field label="Curriculum track">
          <select name="track" style={inputStyle}>
            {tracks.map((t) => (
              <option key={t.id} value={t.id}>{t.title}</option>
            ))}
          </select>
        </Field>
        <Field label="Start time (in the batch's time zone)">
          <input name="start_time" type="time" required defaultValue="17:00" style={inputStyle} />
        </Field>
        <Field label="Time zone of the class">
          <select name="timezone" style={inputStyle} value={tz} onChange={(e) => setTz(e.target.value)}>
            {TIMEZONES.map((t) => (
              <option key={t} value={t}>{t.replace("_", " ")}</option>
            ))}
          </select>
        </Field>
        <Field label="Length (minutes)">
          <input name="duration_min" type="number" min={15} max={240} defaultValue={60} style={inputStyle} />
        </Field>
        <Field label="Meeting link (optional)" hint="Zoom, Google Meet or Teams link starting with https://">
          <input name="meeting_url" type="url" style={inputStyle} />
        </Field>
      </div>
      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend style={{ fontWeight: 700, marginBottom: 6 }}>Class days</legend>
        <div className="row">
          {WEEKDAYS.map((d) => (
            <label key={d} className="chip" style={{ minHeight: 44, cursor: "pointer" }}>
              <input type="checkbox" name="days" value={d} defaultChecked={d === "Sat"} /> {d}
            </label>
          ))}
        </div>
      </fieldset>
      <Status state={state} />
      <button type="submit" className="btn btn-blue" disabled={pending}>
        {pending ? "Creating…" : "Create batch"}
      </button>
    </form>
  );
}

export function CreateTeacherForm() {
  const [state, action, pending] = useActionState(createTeacherAction, initial);
  return (
    <form action={action} className="stack">
      <div className="grid grid-2" style={{ gap: 14 }}>
        <Field label="Name">
          <input name="name" required style={inputStyle} />
        </Field>
        <Field label="Username">
          <input name="username" required style={inputStyle} autoCapitalize="none" />
        </Field>
        <Field label="Role">
          <select name="role" style={inputStyle} defaultValue="teacher">
            <option value="teacher">Teacher: manages students and batches</option>
            <option value="admin">Admin: also manages the team</option>
          </select>
        </Field>
      </div>
      <Status state={state} />
      {state.created && <Credentials created={state.created} note={state.ok} />}
      <button type="submit" className="btn btn-blue" disabled={pending}>
        {pending ? "Adding…" : "Add team member"}
      </button>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, initial);
  return (
    <form action={action} className="stack" style={{ maxWidth: 420 }}>
      <Field label="Current password">
        <input name="current" type="password" required style={inputStyle} autoComplete="current-password" />
      </Field>
      <Field label="New password">
        <input name="next" type="password" required minLength={8} style={inputStyle} autoComplete="new-password" />
      </Field>
      <Status state={state} />
      <button type="submit" className="btn" disabled={pending}>
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}
