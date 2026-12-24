"use server";

import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn } from "@/lib/(auth)/auth";
import { prisma } from "@/lib/db/prisma";
import { registerSchema } from "@/lib/validation/auth";

export type RegisterState = {
  errors?: {
    name?: string[];
    email?: string[];
    password?: string[];
    confirmPassword?: string[];
    role?: string[];
  };
  formError?: string;
  success?: string;
  values?: {
    name?: string;
    email?: string;
    role?: "BUYER" | "SELLER";
  };
};

export async function register(
  _prevState: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const rawName = String(formData.get("name") ?? "");
  const rawEmail = String(formData.get("email") ?? "");
  const rawRole = formData.get("role") === "SELLER" ? "SELLER" : "BUYER";

  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      values: { name: rawName, email: rawEmail, role: rawRole },
    };
  }

  const { name, email, password, role } = parsed.data;

  try {
    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return {
        errors: { email: ["An account with this email already exists."] },
        values: { name, email, role },
      };
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
      },
      select: { id: true },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        errors: { email: ["An account with this email already exists."] },
        values: { name, email, role },
      };
    }

    console.error("[register] Failed to create account:", error);
    return {
      formError: "We could not create your account right now. Please try again.",
      values: { name, email, role },
    };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: role === "SELLER" ? "/seller" : "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        success: "Your account has been created. Please sign in to continue.",
      };
    }
    throw error;
  }

  return {
    success: "Your account has been created. Redirecting...",
  };
}
