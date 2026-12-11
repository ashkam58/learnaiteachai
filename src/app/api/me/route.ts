import { getUser } from "@/server/auth";

export const dynamic = "force-dynamic";

/** Lets static pages know who is signed in without making those pages dynamic. */
export async function GET() {
  const user = await getUser();
  return Response.json(
    { user: user ? { name: user.name, role: user.role } : null },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
