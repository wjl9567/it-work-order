import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ClipboardList, Clock, CheckCircle, AlertCircle } from "lucide-react";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) return null;

  const [total, pending, processing, completed, myPending] = await Promise.all([
    prisma.workOrder.count(),
    prisma.workOrder.count({ where: { status: "PENDING" } }),
    prisma.workOrder.count({ where: { status: { in: ["ASSIGNED", "PROCESSING"] } } }),
    prisma.workOrder.count({ where: { status: "COMPLETED" } }),
    session.role === "IT"
      ? prisma.workOrder.count({
          where: { assigneeId: session.id, status: { in: ["ASSIGNED", "PROCESSING"] } },
        })
      : 0,
  ]);

  const recent = await prisma.workOrder.findMany({
    take: 8,
    orderBy: { createdAt: "desc" },
    include: {
      creator: { select: { realName: true } },
      department: { select: { name: true } },
    },
  });

  const cards = [
    { label: "工单总数", value: total, icon: ClipboardList, color: "text-slate-600", bg: "bg-slate-50" },
    { label: "待处理", value: pending, icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "处理中", value: processing, icon: AlertCircle, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "已完成", value: completed, icon: CheckCircle, color: "text-teal-600", bg: "bg-teal-50" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text)]">工作台</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {session.role === "IT" && myPending > 0
            ? `您当前有 ${myPending} 个待处理工单`
            : "欢迎使用医院 IT 运维管理系统"}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[var(--muted)]">{card.label}</span>
                <span className={`rounded-lg p-2 ${card.bg} ${card.color}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-semibold text-[var(--text)]">{card.value}</p>
            </div>
          );
        })}
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
          <h2 className="font-medium text-[var(--text)]">最近工单</h2>
          <Link
            href="/dashboard/work-orders"
            className="text-sm text-[var(--primary)] hover:underline"
          >
            查看全部
          </Link>
        </div>
        <ul className="divide-y divide-[var(--border)]">
          {recent.length === 0 ? (
            <li className="px-4 py-8 text-center text-sm text-[var(--muted)]">
              暂无工单
            </li>
          ) : (
            recent.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/dashboard/work-orders/${order.id}`}
                  className="flex items-center justify-between px-4 py-3 text-sm hover:bg-slate-50"
                >
                  <span className="truncate font-medium text-[var(--text)]">
                    {order.title}
                  </span>
                  <span className="ml-2 shrink-0 text-[var(--muted)]">
                    {order.department.name} · {order.creator.realName}
                  </span>
                </Link>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
