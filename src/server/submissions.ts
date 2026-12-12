"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getUser, requireUser } from "./auth";
import { exec } from "./db";
import { lessonBySlug } from "@/content/curriculum";
import { ASK_KIND_IDS, type AskKind } from "@/content/ask";

export interface AskState {
  error?: string;
  ok?: string;
}

const ROLES = ["student", "parent", "teacher", "other"];

const str = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);

// ---------- spam protection (per server instance; use a shared store such as Redis at scale) ----------
const recent = new Map<string, number[]>();
function tooMany(ip: string): boolean {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) recent.clear();
  return hits.length > 5;
}

export async function submitAction(_: AskState, fd: FormData): Promise<AskState> {
  // bots fill every field, people never see this one
  if (str(fd, "website", 200)) return { ok: "Thanks! Your message has been sent." };
  const startedAt = Number(fd.get("t") ?? 0);
  if (startedAt && Date.now() - startedAt < 2500) return { error: "That was very fast. Please check your message and send it again." };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (tooMany(ip)) return { error: "You've sent a few messages already. Please wait 10 minutes, or message us on WhatsApp." };

  const kind = str(fd, "kind", 20) as AskKind;
  if (!ASK_KIND_IDS.includes(kind)) return { error: "Choose what you're sending." };
  const user = await getUser();
  const name = str(fd, "name", 80) || user?.name || "";
  if (!name) return { error: "Please tell us your name (a first name is fine)." };
  const contact = str(fd, "contact", 120);
  if (kind === "enquiry" && !contact) return { error: "Add an email or WhatsApp number so we can reply about classes." };
  if (contact && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) && !/^\+?[\d\s()-]{8,20}$/.test(contact)) {
    return { error: "That contact doesn't look like an email or a phone number." };
  }
  if (contact && fd.get("consent") !== "on") return { error: "Tick the box so we may use your contact details to reply." };
  const role = ROLES.includes(str(fd, "role", 20)) ? str(fd, "role", 20) : null;
  const lessonSlug = str(fd, "lesson", 80);
  const lesson = lessonSlug && lessonBySlug(lessonSlug) ? lessonSlug : null;
  const link = str(fd, "link", 400);
  if (link && !/^https:\/\/[^\s]+$/i.test(link)) return { error: "Links must start with https:// (for example a GitHub, Colab or Replit link)." };
  if (kind === "project" && !link && str(fd, "message", 4000).length < 40) {
    return { error: "Add a link to your project, or describe what you made in a few sentences." };
  }
  const message = str(fd, "message", 4000);
  if (message.length < 10) return { error: "Please write a little more (at least 10 characters)." };

  await exec(
    `INSERT INTO submissions (id, kind, name, contact, sender_role, lesson, link, message, student_id, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`,
    [randomUUID(), kind, name, contact || null, user?.role === "student" ? "student" : role, lesson, link || null, message, user?.role === "student" ? user.id : null, Date.now()],
  );
  revalidatePath("/teach/inbox");
  return {
    ok: contact
      ? "Thanks! A LearnFun teacher will read this and reply using the contact you gave."
      : user?.role === "student"
        ? "Thanks! Your teacher will see this in their inbox."
        : "Thanks! A LearnFun teacher will read this. Add a contact next time if you'd like a reply.",
  };
}

export async function setSubmissionStatusAction(fd: FormData) {
  await requireUser(["admin", "teacher"], "/teach/inbox");
  const id = String(fd.get("id") ?? "");
  const status = fd.get("status") === "done" ? "done" : "new";
  await exec("UPDATE submissions SET status = ? WHERE id = ?", [status, id]);
  revalidatePath("/teach/inbox");
}

export async function deleteSubmissionAction(fd: FormData) {
  await requireUser(["admin"], "/teach/inbox");
  await exec("DELETE FROM submissions WHERE id = ?", [String(fd.get("id") ?? "")]);
  revalidatePath("/teach/inbox");
}
