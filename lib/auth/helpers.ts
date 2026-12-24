import type { Role } from "@prisma/client";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/(auth)/auth";

export async function requireUser() {
  await io();
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return session.user;
}

export async function requireRole(role: Role) {
  const user = await requireUser();

  if (user.role !== role) {
    redirect(role === "SELLER" ? "/dashboard" : "/seller");
  }

  return user;
}
