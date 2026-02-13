import { clsx } from "clsx";

const map: Record<string, { label: string; className: string }> = {
  LOW: { label: "低", className: "bg-slate-100 text-slate-600" },
  NORMAL: { label: "普通", className: "bg-sky-100 text-sky-800" },
  HIGH: { label: "高", className: "bg-amber-100 text-amber-800" },
  URGENT: { label: "紧急", className: "bg-red-100 text-red-800" },
};

export function PriorityBadge({ priority }: { priority: string }) {
  const t = map[priority] ?? { label: priority, className: "bg-slate-100 text-slate-600" };
  return (
    <span className={clsx("rounded-full px-2 py-0.5 text-xs font-medium", t.className)}>
      {t.label}
    </span>
  );
}
