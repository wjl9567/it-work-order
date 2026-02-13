import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NewWorkOrderForm } from "@/components/NewWorkOrderForm";

export default async function NewWorkOrderPage() {
  const session = await getSession();
  if (!session) return null;

  const departments = await prisma.department.findMany({
    orderBy: { code: "asc" },
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold text-[var(--text)]">新建工单</h1>
      <NewWorkOrderForm departments={departments} />
    </div>
  );
}
