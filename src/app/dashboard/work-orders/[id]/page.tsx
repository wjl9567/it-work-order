import { notFound } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ArrowLeft } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { PriorityBadge } from "@/components/PriorityBadge";
import { WorkOrderActions } from "@/components/WorkOrderActions";

export default async function WorkOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) return null;

  const { id } = await params;
  const order = await prisma.workOrder.findUnique({
    where: { id },
    include: {
      creator: { select: { id: true, realName: true, loginName: true, phone: true } },
      assignee: { select: { id: true, realName: true, loginName: true } },
      department: { select: { id: true, name: true, code: true, contact: true } },
      asset: { select: { id: true, name: true, code: true, location: true } },
    },
  });

  if (!order) notFound();

  const canEdit = session.role === "ADMIN" || session.role === "IT" || order.creatorId === session.id;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/dashboard/work-orders"
        className="inline-flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--text)]"
      >
        <ArrowLeft className="h-4 w-4" />
        返回工单列表
      </Link>

      <div className="card overflow-hidden">
        <div className="border-b border-[var(--border)] bg-slate-50/80 px-6 py-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-semibold text-[var(--text)]">{order.title}</h1>
              <div className="mt-2 flex flex-wrap gap-2">
                <StatusBadge status={order.status} />
                <PriorityBadge priority={order.priority} />
                {order.category && (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                    {order.category}
                  </span>
                )}
              </div>
            </div>
            {canEdit && (
              <WorkOrderActions
                orderId={order.id}
                currentStatus={order.status}
                assigneeId={order.assigneeId}
                session={session}
              />
            )}
          </div>
        </div>

        <dl className="grid gap-4 px-6 py-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-[var(--muted)]">报修科室</dt>
            <dd className="mt-0.5 font-medium text-[var(--text)]">
              {order.department.name}
              {order.department.contact && (
                <span className="ml-2 text-sm font-normal text-[var(--muted)]">
                  {order.department.contact}
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-[var(--muted)]">报修人</dt>
            <dd className="mt-0.5 font-medium text-[var(--text)]">
              {order.creator.realName}
              {order.creator.phone && (
                <span className="ml-2 text-sm font-normal text-[var(--muted)]">
                  {order.creator.phone}
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-[var(--muted)]">处理人</dt>
            <dd className="mt-0.5 font-medium text-[var(--text)]">
              {order.assignee?.realName ?? "未分配"}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-[var(--muted)]">创建时间</dt>
            <dd className="mt-0.5 text-[var(--text)]">
              {new Date(order.createdAt).toLocaleString("zh-CN")}
            </dd>
          </div>
          {order.completedAt && (
            <div>
              <dt className="text-sm text-[var(--muted)]">完成时间</dt>
              <dd className="mt-0.5 text-[var(--text)]">
                {new Date(order.completedAt).toLocaleString("zh-CN")}
              </dd>
            </div>
          )}
          {order.asset && (
            <div className="sm:col-span-2">
              <dt className="text-sm text-[var(--muted)]">关联设备</dt>
              <dd className="mt-0.5 text-[var(--text)]">
                {order.asset.name}
                {order.asset.code && `（${order.asset.code}）`}
                {order.asset.location && ` · ${order.asset.location}`}
              </dd>
            </div>
          )}
        </dl>

        {order.description && (
          <div className="border-t border-[var(--border)] px-6 py-4">
            <dt className="text-sm text-[var(--muted)]">详细描述</dt>
            <dd className="mt-2 whitespace-pre-wrap text-[var(--text)]">
              {order.description}
            </dd>
          </div>
        )}
      </div>
    </div>
  );
}
