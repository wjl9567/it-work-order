"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Dept = { id: string; name: string; code: string | null };

const PRIORITIES = [
  { value: "LOW", label: "低" },
  { value: "NORMAL", label: "普通" },
  { value: "HIGH", label: "高" },
  { value: "URGENT", label: "紧急" },
];

const CATEGORIES = ["网络", "电脑", "打印机", "电话", "系统", "其他"];

export function NewWorkOrderForm({ departments }: { departments: Dept[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = e.currentTarget;
    const formData = new FormData(form);
    try {
      const res = await fetch("/api/work-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.get("title"),
          description: formData.get("description"),
          priority: formData.get("priority") || "NORMAL",
          category: formData.get("category") || null,
          departmentId: formData.get("departmentId"),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "提交失败");
        return;
      }
      router.push(`/dashboard/work-orders/${data.id}`);
      router.refresh();
    } catch {
      setError("网络错误，请重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4 p-6">
      <div>
        <label htmlFor="title" className="label">标题 *</label>
        <input
          id="title"
          name="title"
          type="text"
          className="input"
          placeholder="简要描述问题"
          required
        />
      </div>
      <div>
        <label htmlFor="departmentId" className="label">科室 *</label>
        <select id="departmentId" name="departmentId" className="input" required>
          <option value="">请选择科室</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="priority" className="label">优先级</label>
          <select id="priority" name="priority" className="input">
            {PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="category" className="label">类别</label>
          <select id="category" name="category" className="input">
            <option value="">请选择</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="description" className="label">详细描述</label>
        <textarea
          id="description"
          name="description"
          className="input min-h-[100px] resize-y"
          placeholder="请详细描述故障现象、发生时间等"
        />
      </div>
      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
      )}
      <div className="flex gap-3">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "提交中…" : "提交工单"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-secondary"
        >
          取消
        </button>
      </div>
    </form>
  );
}
