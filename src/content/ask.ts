/** What learners, parents and teachers can send through the /ask form. */
export const ASK_KINDS = [
  { id: "question", label: "A question about a lesson", emoji: "🤔" },
  { id: "project", label: "My project or exercise to check", emoji: "🚀" },
  { id: "feedback", label: "Feedback or a bug on the site", emoji: "🛠️" },
  { id: "enquiry", label: "Live classes for me or my child", emoji: "🎓" },
] as const;

export type AskKind = (typeof ASK_KINDS)[number]["id"];
export const ASK_KIND_IDS = ASK_KINDS.map((k) => k.id) as AskKind[];
export const askKindLabel = (id: string) => ASK_KINDS.find((k) => k.id === id)?.label ?? id;
