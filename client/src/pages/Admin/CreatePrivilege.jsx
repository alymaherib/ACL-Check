import { useState } from "react";
import { createOperator } from "../../api/users";
import { useAuth } from "../../context/AuthContext";

const ROLES = [
  { value: "admin", label: "Admin" },
  { value: "event_office", label: "Event Office" }
];

export default function CreatePrivilege() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    role: "event_office",
    password: ""
  });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  if (!user || user.role !== "admin") {
    return (
      <main className="max-w-3xl mx-auto px-4 py-10 text-white">
        <h1 className="text-2xl font-bold mb-2">Create operators</h1>
        <p>Admins only.</p>
      </main>
    );
  }

  async function submit(e) {
    e.preventDefault();
    setMsg("");
    setBusy(true);
    try {
      const payload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        role: form.role
      };
      if (form.password.trim()) payload.password = form.password.trim();

      const res = await createOperator(payload);
      setMsg(`Created ${res?.user?.role} — ${res?.user?.email}`);
      setForm({ firstName: "", lastName: "", email: "", role: "event_office", password: "" });
    } catch (err) {
      setMsg(err?.response?.data?.message || err.message || "Failed to create user");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 text-white">
      <h1 className="text-2xl font-bold mb-1">Create operators</h1>
      <p className="text-neutral-300 mb-6">Create Admin or Event Office accounts.</p>

      {msg && <div className="mb-4 rounded border border-neutral-700 p-3 bg-neutral-900/60">{msg}</div>}

      <form onSubmit={submit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">First name</label>
            <input
              className="w-full rounded bg-neutral-900 border border-neutral-700 px-3 py-2"
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Last name</label>
            <input
              className="w-full rounded bg-neutral-900 border border-neutral-700 px-3 py-2"
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm mb-1">Email</label>
          <input
            type="email"
            className="w-full rounded bg-neutral-900 border border-neutral-700 px-3 py-2"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">Role</label>
            <select
              className="w-full rounded bg-neutral-900 border border-neutral-700 px-3 py-2"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm mb-1">Password (optional)</label>
            <input
              className="w-full rounded bg-neutral-900 border border-neutral-700 px-3 py-2"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="leave blank to auto-generate by server"
            />
          </div>
        </div>

        <button
          className="rounded bg-indigo-600 hover:bg-indigo-500 px-4 py-2 disabled:opacity-50"
          disabled={busy}
        >
          {busy ? "Creating..." : "Create"}
        </button>
      </form>
    </main>
  );
}
