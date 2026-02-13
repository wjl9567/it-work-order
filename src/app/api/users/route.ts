import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// 获取可分配工单的用户列表（IT 或管理员）
export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const users = await prisma.user.findMany({
    where: { role: { in: ["ADMIN", "IT"] } },
    select: { id: true, loginName: true, realName: true, role: true },
    orderBy: { realName: "asc" },
  });
  return NextResponse.json(users);
}
