import { clearSession, updateSession, useSession } from "@tanstack/react-start/server";

type AdminSession = { ownerVerified?: boolean };

function sessionConfig() {
  const password = process.env["ADMIN_SESSION_SECRET"];
  if (!password) throw new Error("Owner sign-in is not configured.");

  return {
    password,
    name: "om-ac-owner-session",
    maxAge: 60 * 60 * 12,
    cookie: {
      sameSite: "none" as const,
      secure: true,
      httpOnly: true,
      path: "/",
    },
  };
}

export async function isAdminAuthenticated() {
  const session = await useSession<AdminSession>(sessionConfig());
  return session.data.ownerVerified === true;
}

export async function assertAdminAuthenticated() {
  if (!(await isAdminAuthenticated())) {
    throw new Error("Your owner session has expired. Enter your PIN again.");
  }
}

export async function createAdminSession() {
  await updateSession<AdminSession>(sessionConfig(), { ownerVerified: true });
}

export async function destroyAdminSession() {
  await clearSession(sessionConfig());
}
