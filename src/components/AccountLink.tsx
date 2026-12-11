"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getMe, type Me } from "@/lib/sync";

/** "Sign in", "My classes" or "Teacher", without making static pages dynamic. */
export function AccountLink({ className = "btn btn-sm" }: { className?: string }) {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const pathname = usePathname();
  useEffect(() => {
    getMe(true).then(setMe);
  }, [pathname]);
  if (me === undefined) return <span className={className} style={{ visibility: "hidden" }} aria-hidden>Sign in</span>;
  if (!me) return <Link href="/login" className={className}>Sign in</Link>;
  return (
    <Link href={me.role === "student" ? "/my" : "/teach"} className={className}>
      {me.role === "student" ? "My classes" : "Teacher"}
    </Link>
  );
}
