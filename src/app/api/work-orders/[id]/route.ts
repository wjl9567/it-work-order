import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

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

  if (!order) {
    return NextResponse.json({ error: "工单不存在" }, { status: 404 });
  }

  return NextResponse.json(order);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const { status, assigneeId, priority, title, description, category } = body;

  const canAssign = session.role === "ADMIN" || session.role === "IT";
  const canChangeStatus = canAssign || session.id === (await prisma.workOrder.findUnique({ where: { id } }))?.creatorId;

  const updateData: Record<string, unknown> = {};
  if (title !== undefined) updateData.title = String(title).trim();
  if (description !== undefined) updateData.description = description ? String(description).trim() : null;
  if (category !== undefined) updateData.category = category ? String(category).trim() : null;
  if (priority !== undefined) updateData.priority = priority;
  if (status !== undefined && canChangeStatus) updateData.status = status;
  if (assigneeId !== undefined && canAssign) updateData.assigneeId = assigneeId || null;
  if (status === "COMPLETED") updateData.completedAt = new Date();

  const order = await prisma.workOrder.update({
    where: { id },
    data: updateData,
    include: {
      creator: { select: { id: true, realName: true, loginName: true } },
      assignee: { select: { id: true, realName: true, loginName: true } },
      department: { select: { id: true, name: true, code: true } },
      asset: { select: { id: true, name: true, code: true } },
    },
  });

  return NextResponse.json(order);
}
