"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SearchBar() {
  const router = useRouter();
  const [q, setQ] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const query = q.trim();
        router.push(query ? `/products?q=${encodeURIComponent(query)}` : "/products");
      }}
      className="w-full max-w-md"
    >
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search for products, brands..."
        className="w-full rounded-full border border-line bg-paper-raised px-4 py-2 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-marigold"
      />
    </form>
  );
}
