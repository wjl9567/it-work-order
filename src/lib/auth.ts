import { cookies } from "next/headers";
import * as bcrypt from "bcryptjs";
import { prisma } from "./prisma";

const SESSION_COOKIE = "it_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 天

export interface SessionUser {
  id: string;
  loginName: string;
  realName: string;
  role: string;
  departmentId: string | null;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function login(loginName: string, password: string): Promise<SessionUser | null> {
  const user = await prisma.user.findUnique({
    where: { loginName },
    include: { department: true },
  });
  if (!user || !(await verifyPassword(password, user.password))) return null;
  const session: SessionUser = {
    id: user.id,
    loginName: user.loginName,
    realName: user.realName,
    role: user.role,
    departmentId: user.departmentId,
  };
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, JSON.stringify(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE,
    path: "/",
  });
  return session;
}

export async function logout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
}

export function requireRole(allowed: string[]): (session: SessionUser | null) => boolean {
  return (session) => !!session && allowed.includes(session.role);
}
