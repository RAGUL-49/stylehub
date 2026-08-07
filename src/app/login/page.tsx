"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/";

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
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        setSubmitting(false);
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setError(data.error ?? "Login failed");
          return;
        }
        router.push(next);
        router.refresh();
      }}
      className="mx-auto max-w-sm px-4 py-16"
    >
      <h1 className="mb-6 text-2xl font-semibold">Log in</h1>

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
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="mt-1 mb-4 w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
      />

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-marigold px-6 py-2.5 text-sm font-medium text-ink hover:opacity-90 disabled:opacity-50"
      >
        {submitting ? "Logging in..." : "Log in"}
      </button>

      <div className="mt-4 rounded border border-line/80 bg-paper-raised p-3 text-sm text-ink-soft">
        <p className="font-medium text-ink">Demo admin access</p>
        <p className="mt-1">Email: admin@stylehub.com</p>
        <p>Password: admin123</p>
      </div>

      <p className="mt-4 text-sm text-ink-soft">
        No account? <Link href="/register" className="underline">Register</Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
