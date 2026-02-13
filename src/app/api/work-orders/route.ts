import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const departmentId = searchParams.get("departmentId");
  const myOnly = searchParams.get("myOnly") === "true";

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (departmentId) where.departmentId = departmentId;
  if (myOnly) {
    if (session.role === "IT") where.assigneeId = session.id;
    else if (session.role === "STAFF") where.creatorId = session.id;
    else if (session.role !== "ADMIN") where.creatorId = session.id;
  }

  const list = await prisma.workOrder.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      creator: { select: { id: true, realName: true, loginName: true } },
      assignee: { select: { id: true, realName: true, loginName: true } },
      department: { select: { id: true, name: true, code: true } },
      asset: { select: { id: true, name: true, code: true } },
    },
  });

  return NextResponse.json(list);
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const body = await request.json();
  const { title, description, priority, category, departmentId, assetId } = body;
  if (!title || !departmentId) {
    return NextResponse.json(
      { error: "标题和科室为必填" },
      { status: 400 }
    );
  }

  const order = await prisma.workOrder.create({
    data: {
      title: String(title).trim(),
      description: description ? String(description).trim() : null,
      priority: priority || "NORMAL",
      category: category ? String(category).trim() : null,
      departmentId,
      assetId: assetId || null,
      creatorId: session.id,
      status: "PENDING",
    },
    include: {
      creator: { select: { id: true, realName: true, loginName: true } },
      department: { select: { id: true, name: true, code: true } },
    },
  });

  return NextResponse.json(order);
}
