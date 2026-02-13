import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "医院 IT 运维管理系统",
  description: "工单报修与运维管理",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
