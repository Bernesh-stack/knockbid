"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/lib/(auth)/auth";
import { prisma } from "@/lib/db/prisma";
import { loginSchema } from "@/lib/validation/auth";

export type LoginState = {
  errors?: {
    email?: string[];
    password?: string[];
  };
  formError?: string;
  values?: {
    email?: string;
  };
};

function getSafeCallbackUrl(raw: FormDataEntryValue | null): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (
    !trimmed ||
    trimmed === "/" ||
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\")
  ) {
    return null;
  }
  return trimmed;
}

export async function login(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const rawEmail = String(formData.get("email") ?? "");

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      values: { email: rawEmail },
    };
  }

  const { email, password } = parsed.data;
  const callbackUrl = getSafeCallbackUrl(formData.get("callbackUrl"));

  let redirectTo = callbackUrl ?? "/dashboard";

  if (!callbackUrl) {
    try {
      const user = await prisma.user.findUnique({
        where: { email },
        select: { role: true },
      });
      if (user?.role === "SELLER") {
        redirectTo = "/seller";
      }
    } catch (error) {
      console.error("[login] Failed to resolve redirect role:", error);
    }
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return {
          formError: "Invalid email or password. Please try again.",
          values: { email },
        };
      }
      return {
        formError: "Unable to sign in right now. Please try again.",
        values: { email },
      };
    }
    throw error;
  }

  return {};
}
