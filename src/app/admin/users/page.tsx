import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import UserRoleToggle from "@/components/admin/UserRoleToggle";

export default async function AdminUsersPage() {
  const session = await getAdminSession();
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Users</h1>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-ink-soft">
              <th className="py-2 pr-4">Name</th>
              <th className="py-2 pr-4">Email</th>
              <th className="py-2 pr-4">Role</th>
              <th className="py-2 pr-4">Joined</th>
              <th className="py-2 pr-4" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="py-2 pr-4 font-medium">{u.name}</td>
                <td className="py-2 pr-4 text-ink-soft">{u.email}</td>
                <td className="py-2 pr-4">{u.role}</td>
                <td className="py-2 pr-4 text-ink-soft">
                  {u.createdAt.toLocaleDateString()}
                </td>
                <td className="py-2 pr-4">
                  <UserRoleToggle userId={u.id} role={u.role} isSelf={u.id === session?.userId} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
