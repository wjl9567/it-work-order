import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { DashboardNav } from "@/components/DashboardNav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="flex min-h-screen">
      <aside className="w-56 border-r border-[var(--border)] bg-white">
        <div className="sticky top-0 flex h-14 items-center border-b border-[var(--border)] px-4">
          <span className="font-medium text-[var(--text)]">IT 运维管理</span>
        </div>
        <DashboardNav user={session} />
      </aside>
      <main className="flex-1 overflow-auto p-6">{children}</main>
    </div>
  );
}
