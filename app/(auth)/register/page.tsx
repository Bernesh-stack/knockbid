import type { Metadata } from "next";
import { AuthShell } from "@/components/layout/auth-shell";
import { RegisterForm } from "@/components/forms/register-form";

export const metadata: Metadata = {
  title: "Create Account | KNOCKBID",
  description: "Create your KNOCKBID account to start bidding and selling.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      eyebrow="Join the marketplace"
      title="Create your account"
      subtitle="Start bidding on curated auctions or listing your own items in minutes."
    >
      <RegisterForm />
    </AuthShell>
  );
}
