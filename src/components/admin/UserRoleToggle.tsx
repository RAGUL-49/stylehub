"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function UserRoleToggle({
  userId,
  role,
  isSelf,
}: {
  userId: string;
  role: "CUSTOMER" | "ADMIN";
  isSelf: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function toggle() {
    setError(null);
    setSubmitting(true);
    const nextRole = role === "ADMIN" ? "CUSTOMER" : "ADMIN";
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not update role");
      return;
    }
    router.refresh();
  }

  if (isSelf) {
    return <span className="text-xs text-ink-faint">(you)</span>;
  }

  return (
    <div>
      <button onClick={toggle} disabled={submitting} className="text-sm underline disabled:opacity-50">
        {role === "ADMIN" ? "Demote to customer" : "Promote to admin"}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
