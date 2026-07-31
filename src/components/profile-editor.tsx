"use client";

import { useState, type FormEvent } from "react";
import { BRAND } from "@/lib/tokens";

interface UserData {
  id: number;
  email: string;
  name: string;
  phone?: string | null;
  role: string;
  avatarUrl?: string | null;
  createdAt: string;
}

interface Props {
  user: UserData;
}

export default function ProfileEditor({ user }: Props) {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const body: Record<string, string> = { name, phone };
      if (newPassword) {
        body.currentPassword = currentPassword;
        body.newPassword = newPassword;
      }
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Update failed" });
        return;
      }
      setMessage({ type: "success", text: "Profile updated" });
      setCurrentPassword("");
      setNewPassword("");
    } catch {
      setMessage({ type: "error", text: "Network error" });
    } finally {
      setSaving(false);
    }
  }

  const inputCls =
    "w-full rounded-card border border-border px-4 py-2.5 text-sm text-text placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30";

  return (
    <form onSubmit={handleSave} className="toke-card space-y-5 p-8">
      <h2 className="text-xl font-bold">Edit profile</h2>

      {message && (
        <div
          role="alert"
          className={`rounded-card p-3 text-sm ${
            message.type === "success"
              ? "bg-success/10 text-success"
              : "bg-error/10 text-error"
          }`}
        >
          {message.text}
        </div>
      )}

      <div>
        <label htmlFor="pe-name" className="mb-1 block text-sm font-medium text-text">Name</label>
        <input id="pe-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
      </div>

      <div>
        <label htmlFor="pe-email" className="mb-1 block text-sm font-medium text-text">Email</label>
        <input id="pe-email" type="email" disabled value={user.email} className={`${inputCls} bg-primary-light/40 text-text-secondary`} />
      </div>

      <div>
        <label htmlFor="pe-phone" className="mb-1 block text-sm font-medium text-text">Phone</label>
        <input id="pe-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
      </div>

      <hr className="border-border" />
      <p className="text-sm font-medium text-text">Change password <span className="text-text-secondary">(optional)</span></p>

      <div>
        <label htmlFor="pe-current" className="mb-1 block text-sm text-text-secondary">Current password</label>
        <input id="pe-current" type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={inputCls} />
      </div>

      <div>
        <label htmlFor="pe-new" className="mb-1 block text-sm text-text-secondary">New password</label>
        <input id="pe-new" type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputCls} />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-pill bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save changes"}
      </button>

      <p className="text-xs text-text-secondary">
        Personalisation by {BRAND.assistant} will be configurable here (sizes, style, budget,
        consent toggles) in the onboarding milestone.
      </p>
    </form>
  );
}
