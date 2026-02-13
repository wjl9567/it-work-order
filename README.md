# 医院 IT 运维管理系统

面向医院使用的 IT 工单报修与运维管理系统，支持科室报修、IT 派单与处理、管理员统计与权限管理。

## 功能概览

- **工单管理**：新建、查看、筛选、分配、处理、完成/取消
- **角色与权限**：管理员(ADMIN)、IT 运维(IT)、科室人员(STAFF)
- **科室与用户**：科室维护、报修人/处理人关联
- **工作台**：工单统计、最近工单列表

## 技术栈

- **Next.js 14**（App Router）+ TypeScript
- **Prisma** + SQLite（可改为 PostgreSQL/MySQL）
- **Tailwind CSS** 样式

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 初始化数据库

```bash
npx prisma generate
npx prisma db push
npm run db:seed
```

### 3. 启动开发服务

```bash
npm run dev
```

浏览器访问 [http://localhost:3000](http://localhost:3000)。

### 演示账号

| 登录名   | 密码     | 角色   |
|----------|----------|--------|
| admin    | admin123 | 管理员 |
| it01     | admin123 | IT 人员 |
| staff01  | staff123 | 科室人员 |

## 项目结构

```
src/
  app/              # 页面与 API 路由
    api/            # 登录、工单、科室、用户、统计等接口
    dashboard/      # 工作台、工单列表、工单详情、新建工单
    login/          # 登录页
  components/       # 公共组件（导航、工单表单、状态标签等）
  lib/              # Prisma 客户端、认证（Session Cookie）
prisma/
  schema.prisma     # 数据模型
  seed.ts           # 初始数据
```

## 后续可扩展

- 资产/设备管理（已留模型，可做 CRUD 与工单关联）
- 用户管理界面（增删改用户、科室）
- 消息/邮件通知（工单分配、完成提醒）
- 导出报表、统计图表
- 更换为 PostgreSQL 以适配生产环境

## 生产部署说明

1. 将 `prisma/schema.prisma` 中 `datasource db` 改为 PostgreSQL 或 MySQL，并设置 `DATABASE_URL` 环境变量。
2. 执行 `npx prisma migrate deploy` 应用迁移。
3. 修改 Cookie 与密码策略（HTTPS、强密码等）。
4. 使用 `npm run build && npm run start` 启动。
