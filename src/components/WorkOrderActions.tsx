"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { SessionUser } from "@/lib/auth";

type User = { id: string; loginName: string; realName: string; role: string };

export function WorkOrderActions({
  orderId,
  currentStatus,
  assigneeId,
  session,
}: {
  orderId: string;
  currentStatus: string;
  assigneeId: string | null;
  session: SessionUser;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [users, setUsers] = useState<User[]>([]);
  const [showAssign, setShowAssign] = useState(false);
  const [assignTo, setAssignTo] = useState(assigneeId ?? "");
  const [status, setStatus] = useState(currentStatus);

  const isITOrAdmin = session.role === "ADMIN" || session.role === "IT";

  async function loadUsers() {
    if (users.length > 0) return;
    const res = await fetch("/api/users");
    const data = await res.json();
    if (res.ok) setUsers(data);
  }

  async function handleAssign(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await fetch(`/api/work-orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assigneeId: assignTo || null,
          status: assignTo ? "ASSIGNED" : status,
        }),
      });
      if (res.ok) {
        setShowAssign(false);
        router.refresh();
      }
    });
  }

  async function handleStatusChange(newStatus: string) {
    startTransition(async () => {
      const res = await fetch(`/api/work-orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setStatus(newStatus);
        router.refresh();
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {isITOrAdmin && (
        <>
          <button
            type="button"
            onClick={() => {
              setShowAssign(!showAssign);
              if (!showAssign) loadUsers();
            }}
            className="btn-secondary text-sm"
          >
            {assigneeId ? "改派" : "分配"}
          </button>
          {showAssign && (
            <form
              onSubmit={handleAssign}
              className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border)] bg-white p-2"
            >
              <select
                value={assignTo}
                onChange={(e) => setAssignTo(e.target.value)}
                className="input w-auto min-w-[120px] text-sm"
              >
                <option value="">未分配</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.realName}（{u.loginName}）
                  </option>
                ))}
              </select>
              <button type="submit" className="btn-primary text-sm" disabled={isPending}>
                {isPending ? "保存中…" : "确定"}
              </button>
              <button
                type="button"
                onClick={() => setShowAssign(false)}
                className="btn-ghost text-sm"
              >
                取消
              </button>
            </form>
          )}
        </>
      )}
      {isITOrAdmin && currentStatus === "ASSIGNED" && (
        <button
          type="button"
          onClick={() => handleStatusChange("PROCESSING")}
          className="btn-primary text-sm"
          disabled={isPending}
        >
          开始处理
        </button>
      )}
      {(isITOrAdmin || session.id === assigneeId) &&
        (currentStatus === "PROCESSING" || currentStatus === "ASSIGNED") && (
        <button
          type="button"
          onClick={() => handleStatusChange("COMPLETED")}
          className="btn-primary text-sm"
          disabled={isPending}
        >
          标记完成
        </button>
      )}
      {currentStatus !== "CANCELLED" && currentStatus !== "COMPLETED" && (
        <button
          type="button"
          onClick={() => handleStatusChange("CANCELLED")}
          className="btn-ghost text-sm text-red-600 hover:bg-red-50"
          disabled={isPending}
        >
          取消工单
        </button>
      )}
    </div>
  );
}
