"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        setSubmitting(true);
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        setSubmitting(false);
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setError(data.error ?? "Registration failed");
          return;
        }
        router.push("/");
        router.refresh();
      }}
      className="mx-auto max-w-sm px-4 py-16"
    >
      <h1 className="mb-6 text-2xl font-semibold">Create an account</h1>

      <label className="block text-sm font-medium">Name</label>
      <input
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="mt-1 mb-4 w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
      />

      <label className="block text-sm font-medium">Email</label>
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="mt-1 mb-4 w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
      />

      <label className="block text-sm font-medium">Password</label>
      <input
        type="password"
        required
        minLength={8}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="mt-1 mb-1 w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
      />
      <p className="mb-4 text-xs text-ink-soft">At least 8 characters.</p>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-marigold px-6 py-2.5 text-sm font-medium text-ink hover:opacity-90 disabled:opacity-50"
      >
        {submitting ? "Creating account..." : "Create account"}
      </button>

      <p className="mt-4 text-sm text-ink-soft">
        Already have an account? <Link href="/login" className="underline">Log in</Link>
      </p>
    </form>
  );
}
