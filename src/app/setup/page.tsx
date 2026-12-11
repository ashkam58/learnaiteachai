import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SetupForm } from "@/components/portal/Forms";
import { countAdmins } from "@/server/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "First-time setup",
  robots: { index: false, follow: false },
};

export default async function SetupPage() {
  if ((await countAdmins()) > 0) redirect("/login");
  const enabled = !!process.env.ADMIN_SETUP_KEY;
  return (
    <div className="wrap section-tight">
      <span className="eyebrow">One-time setup</span>
      <h1>Create the admin account</h1>
      {enabled ? (
        <>
          <p className="lead">
            This page works only until the first admin exists. Enter the setup key from your server&apos;s ADMIN_SETUP_KEY setting.
          </p>
          <SetupForm />
        </>
      ) : (
        <p className="feedback try">
          Setup is switched off. Add <code>ADMIN_SETUP_KEY</code> (a long random value) to the server&apos;s environment, restart, and reload this page.
        </p>
      )}
    </div>
  );
}
