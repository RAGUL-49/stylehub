import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function ProfilePage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/profile");

  const [user, orderCount] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: session.userId },
      select: { name: true, email: true, createdAt: true },
    }),
    prisma.order.count({ where: { userId: session.userId } }),
  ]);

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold">Your profile</h1>

      <dl className="space-y-3 text-sm">
        <div>
          <dt className="text-ink-soft">Name</dt>
          <dd>{user.name}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">Email</dt>
          <dd>{user.email}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">Member since</dt>
          <dd>{user.createdAt.toLocaleDateString()}</dd>
        </div>
      </dl>

      <div className="mt-6 flex gap-4 text-sm">
        <Link href="/orders" className="underline">View orders ({orderCount})</Link>
        <Link href="/settings" className="underline">Settings</Link>
      </div>
    </div>
  );
}
