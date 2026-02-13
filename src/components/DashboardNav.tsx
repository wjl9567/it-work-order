"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { SessionUser } from "@/lib/auth";
import { LayoutDashboard, ClipboardList, LogOut } from "lucide-react";
import { clsx } from "clsx";

const nav = [
  { href: "/dashboard", label: "工作台", icon: LayoutDashboard },
  { href: "/dashboard/work-orders", label: "工单管理", icon: ClipboardList },
];

export function DashboardNav({ user }: { user: SessionUser }) {
  const pathname = usePathname();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  return (
    <div className="flex flex-col py-4">
      <nav className="space-y-0.5 px-2">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-teal-50 text-teal-700 font-medium"
                  : "text-[var(--muted)] hover:bg-slate-50 hover:text-[var(--text)]"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto border-t border-[var(--border)] px-4 pt-4">
        <div className="mb-2 truncate text-sm text-[var(--muted)]">
          {user.realName}（{user.role === "ADMIN" ? "管理员" : user.role === "IT" ? "IT" : "科室" }）
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--muted)] hover:bg-slate-50 hover:text-[var(--text)]"
        >
          <LogOut className="h-4 w-4" />
          退出登录
        </button>
      </div>
    </div>
  );
}
