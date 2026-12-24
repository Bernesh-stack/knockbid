import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/layout/auth-shell";
import { LoginForm } from "@/components/forms/login-form";

export const metadata: Metadata = {
  title: "Sign In | KNOCKBID",
  description: "Sign in to your KNOCKBID auction account.",
};

interface LoginPageProps {
  searchParams: Promise<{
    callbackUrl?: string | string[];
    registered?: string | string[];
  }>;
}

async function LoginFormWithParams({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const rawCallback = Array.isArray(params.callbackUrl)
    ? params.callbackUrl[0]
    : params.callbackUrl;
  const registeredParam = Array.isArray(params.registered)
    ? params.registered[0]
    : params.registered;

  return (
    <LoginForm
      callbackUrl={rawCallback ?? "/"}
      registered={registeredParam === "1"}
    />
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to KNOCKBID"
      subtitle="Enter your credentials to place bids, track auctions, or manage your listings."
    >
      <Suspense fallback={<LoginForm />}>
        <LoginFormWithParams searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
