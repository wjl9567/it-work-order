import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hashed = await bcrypt.hash("admin123", 10);

  const admin = await prisma.user.upsert({
    where: { loginName: "admin" },
    update: {},
    create: {
      loginName: "admin",
      password: hashed,
      realName: "系统管理员",
      role: "ADMIN",
    },
  });

  const itUser = await prisma.user.upsert({
    where: { loginName: "it01" },
    update: {},
    create: {
      loginName: "it01",
      password: hashed,
      realName: "张工",
      role: "IT",
    },
  });

  const depts = [
    { name: "信息科", code: "XXK", contact: "内线1001" },
    { name: "急诊科", code: "JZK", contact: "内线2001" },
    { name: "门诊办", code: "MZB", contact: "内线3001" },
    { name: "住院部", code: "ZYB", contact: "内线4001" },
  ];

  for (const d of depts) {
    await prisma.department.upsert({
      where: { code: d.code },
      update: {},
      create: d,
    });
  }

  const infoDept = await prisma.department.findFirst({ where: { code: "XXK" } });
  const emergencyDept = await prisma.department.findFirst({ where: { code: "JZK" } });
  if (infoDept && emergencyDept) {
    const staffPwd = await bcrypt.hash("staff123", 10);
    await prisma.user.upsert({
      where: { loginName: "staff01" },
      update: {},
      create: {
        loginName: "staff01",
        password: staffPwd,
        realName: "李医生",
        role: "STAFF",
        departmentId: emergencyDept.id,
      },
    });

    await prisma.workOrder.create({
      data: {
        title: "急诊科 3 号电脑无法联网",
        description: "今早发现无法访问内网，已重启无效。",
        status: "PENDING",
        priority: "HIGH",
        category: "网络",
        creatorId: admin.id,
        departmentId: emergencyDept.id,
      },
    });
  }

  console.log("Seed 完成: admin/admin123, it01/admin123, staff01/staff123");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
