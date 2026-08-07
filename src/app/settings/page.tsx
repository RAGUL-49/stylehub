"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SettingsPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [nameStatus, setNameStatus] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold">Settings</h1>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setNameStatus(null);
          const res = await fetch("/api/account", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name }),
          });
          setNameStatus(res.ok ? "Name updated" : "Could not update name");
          if (res.ok) router.refresh();
        }}
        className="mb-10"
      >
        <h2 className="mb-2 text-sm font-semibold">Update name</h2>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New name"
          className="mb-2 w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-full bg-ink px-5 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          Save
        </button>
        {nameStatus && <p className="mt-2 text-sm">{nameStatus}</p>}
      </form>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setPasswordStatus(null);
          const res = await fetch("/api/account/password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ currentPassword, newPassword }),
          });
          const data = await res.json().catch(() => ({}));
          setPasswordStatus(res.ok ? "Password updated" : data.error ?? "Could not update password");
          if (res.ok) {
            setCurrentPassword("");
            setNewPassword("");
          }
        }}
      >
        <h2 className="mb-2 text-sm font-semibold">Change password</h2>
        <input
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder="Current password"
          className="mb-2 w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
        />
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="New password (min 8 chars)"
          minLength={8}
          className="mb-2 w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-full bg-ink px-5 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          Update password
        </button>
        {passwordStatus && <p className="mt-2 text-sm">{passwordStatus}</p>}
      </form>
    </div>
  );
}
