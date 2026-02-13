import { clsx } from "clsx";

const map: Record<string, { label: string; className: string }> = {
  PENDING: { label: "待处理", className: "bg-amber-100 text-amber-800" },
  ASSIGNED: { label: "已分配", className: "bg-blue-100 text-blue-800" },
  PROCESSING: { label: "处理中", className: "bg-cyan-100 text-cyan-800" },
  COMPLETED: { label: "已完成", className: "bg-teal-100 text-teal-800" },
  CANCELLED: { label: "已取消", className: "bg-slate-100 text-slate-600" },
};

export function StatusBadge({ status }: { status: string }) {
  const t = map[status] ?? { label: status, className: "bg-slate-100 text-slate-600" };
  return (
    <span className={clsx("rounded-full px-2 py-0.5 text-xs font-medium", t.className)}>
      {t.label}
    </span>
  );
}
