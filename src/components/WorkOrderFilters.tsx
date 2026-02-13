"use client";

import { useRouter, useSearchParams } from "next/navigation";

type Dept = { id: string; name: string; code: string | null };

export function WorkOrderFilters({
  departments,
  currentStatus,
  currentDepartmentId,
}: {
  departments: Dept[];
  currentStatus?: string;
  currentDepartmentId?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function update(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.push(`/dashboard/work-orders?${next.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm text-[var(--muted)]">状态：</span>
      <select
        className="input w-auto min-w-[100px]"
        value={currentStatus ?? ""}
        onChange={(e) => update("status", e.target.value || null)}
      >
        <option value="">全部</option>
        <option value="PENDING">待处理</option>
        <option value="ASSIGNED">已分配</option>
        <option value="PROCESSING">处理中</option>
        <option value="COMPLETED">已完成</option>
        <option value="CANCELLED">已取消</option>
      </select>
      <span className="text-sm text-[var(--muted)]">科室：</span>
      <select
        className="input w-auto min-w-[120px]"
        value={currentDepartmentId ?? ""}
        onChange={(e) => update("departmentId", e.target.value || null)}
      >
        <option value="">全部</option>
        {departments.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </select>
    </div>
  );
}
