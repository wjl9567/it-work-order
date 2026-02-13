import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Plus, Search } from "lucide-react";
import { WorkOrderFilters } from "@/components/WorkOrderFilters";
import { StatusBadge } from "@/components/StatusBadge";
import { PriorityBadge } from "@/components/PriorityBadge";

export default async function WorkOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; departmentId?: string }>;
}) {
  const session = await getSession();
  if (!session) return null;

  const { status, departmentId } = await searchParams;
  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (departmentId) where.departmentId = departmentId;

  const [orders, departments] = await Promise.all([
    prisma.workOrder.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        creator: { select: { realName: true, loginName: true } },
        assignee: { select: { realName: true } },
        department: { select: { name: true, code: true } },
      },
    }),
    prisma.department.findMany({ orderBy: { code: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-[var(--text)]">工单管理</h1>
        <Link href="/dashboard/work-orders/new" className="btn-primary inline-flex gap-2">
          <Plus className="h-4 w-4" />
          新建工单
        </Link>
      </div>

      <WorkOrderFilters departments={departments} currentStatus={status} currentDepartmentId={departmentId} />

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-slate-50/80">
                <th className="px-4 py-3 text-left font-medium text-[var(--text)]">标题</th>
                <th className="px-4 py-3 text-left font-medium text-[var(--text)]">科室</th>
                <th className="px-4 py-3 text-left font-medium text-[var(--text)]">报修人</th>
                <th className="px-4 py-3 text-left font-medium text-[var(--text)]">状态</th>
                <th className="px-4 py-3 text-left font-medium text-[var(--text)]">优先级</th>
                <th className="px-4 py-3 text-left font-medium text-[var(--text)]">处理人</th>
                <th className="px-4 py-3 text-right font-medium text-[var(--text)]">创建时间</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-[var(--muted)]">
                    暂无工单
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-[var(--border)] hover:bg-slate-50/50"
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/dashboard/work-orders/${order.id}`}
                        className="font-medium text-[var(--primary)] hover:underline"
                      >
                        {order.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-[var(--text)]">{order.department.name}</td>
                    <td className="px-4 py-3 text-[var(--text)]">{order.creator.realName}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3">
                      <PriorityBadge priority={order.priority} />
                    </td>
                    <td className="px-4 py-3 text-[var(--muted)]">
                      {order.assignee?.realName ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-right text-[var(--muted)]">
                      {new Date(order.createdAt).toLocaleDateString("zh-CN")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
