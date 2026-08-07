"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ReviewForm({
  productId,
  isLoggedIn,
}: {
  productId: string;
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  if (!isLoggedIn) {
    return (
      <p className="text-sm text-ink-soft">
        <a href="/login" className="underline">Log in</a> to write a review.
      </p>
    );
  }

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setStatus(null);
        const res = await fetch(`/api/products/${productId}/reviews`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rating, comment: comment || undefined }),
        });
        setStatus(res.ok ? "Review submitted" : "Could not submit review");
        if (res.ok) {
          setComment("");
          router.refresh();
        }
      }}
      className="max-w-md"
    >
      <label className="block text-sm font-medium">Rating</label>
      <select
        value={rating}
        onChange={(e) => setRating(Number(e.target.value))}
        className="mt-1 rounded border border-line bg-transparent px-2 py-1 text-sm"
      >
        {[5, 4, 3, 2, 1].map((r) => (
          <option key={r} value={r}>
            {r} star{r > 1 ? "s" : ""}
          </option>
        ))}
      </select>

      <label className="mt-3 block text-sm font-medium">Comment (optional)</label>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={3}
        className="mt-1 w-full rounded border border-line bg-transparent px-2 py-1 text-sm"
      />

      <button
        type="submit"
        className="mt-3 rounded-full bg-marigold px-5 py-2 text-sm font-medium text-ink hover:opacity-90"
      >
        Submit review
      </button>
      {status && <p className="mt-2 text-sm">{status}</p>}
    </form>
  );
}
