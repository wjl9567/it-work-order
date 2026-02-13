import { NextRequest, NextResponse } from "next/server";
import { login } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { loginName, password } = body;
    if (!loginName || !password) {
      return NextResponse.json(
        { error: "请输入登录名和密码" },
        { status: 400 }
      );
    }
    const user = await login(loginName.trim(), password);
    if (!user) {
      return NextResponse.json(
        { error: "登录名或密码错误" },
        { status: 401 }
      );
    }
    return NextResponse.json({ ok: true, user });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "登录失败" },
      { status: 500 }
    );
  }
}
