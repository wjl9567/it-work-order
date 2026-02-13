import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const [total, pending, processing, completed] = await Promise.all([
    prisma.workOrder.count(),
    prisma.workOrder.count({ where: { status: "PENDING" } }),
    prisma.workOrder.count({ where: { status: { in: ["ASSIGNED", "PROCESSING"] } } }),
    prisma.workOrder.count({ where: { status: "COMPLETED" } }),
  ]);

  let myPending = 0;
  if (session.role === "IT") {
    myPending = await prisma.workOrder.count({
      where: { assigneeId: session.id, status: { in: ["ASSIGNED", "PROCESSING"] } },
    });
  }

  return NextResponse.json({
    total,
    pending,
    processing,
    completed,
    myPending,
  });
}
