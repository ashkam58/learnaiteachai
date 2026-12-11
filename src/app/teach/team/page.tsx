import { ChangePasswordForm, CreateTeacherForm } from "@/components/portal/Forms";
import { requireUser } from "@/server/auth";
import { listStaff } from "@/server/queries";
import { ago } from "@/lib/date";

export const metadata = { title: "Team" };

export default async function TeamPage() {
  await requireUser(["admin"], "/teach/team");
  const staff = await listStaff();
  return (
    <div className="stack">
      <h1 style={{ fontSize: "clamp(2rem,4vw,2.8rem)" }}>Team</h1>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Username</th><th>Role</th><th>Last active</th></tr></thead>
          <tbody>
            {staff.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td className="mono">{s.username}</td>
                <td>{s.role}</td>
                <td>{ago(s.last_seen_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <section className="panel">
          <h2 style={{ fontSize: "1.3rem" }}>Add a teacher</h2>
          <CreateTeacherForm />
        </section>
        <section className="panel">
          <h2 style={{ fontSize: "1.3rem" }}>Change your password</h2>
          <ChangePasswordForm />
        </section>
      </div>
    </div>
  );
}
