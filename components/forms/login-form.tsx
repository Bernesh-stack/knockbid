"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { login, type LoginState } from "@/app/(auth)/login/actions";

interface LoginFormProps {
  callbackUrl?: string;
  registered?: boolean;
}

const initialState: LoginState = {};

export function LoginForm({ callbackUrl = "/", registered = false }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(login, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />

      {registered && !state.formError && (
        <div
          role="status"
          className="border border-teal/40 bg-teal/10 px-4 py-3 text-sm font-sans text-navy"
        >
          Your account has been created. Sign in with your email and password.
        </div>
      )}

      {state.formError && (
        <div
          role="alert"
          className="border border-red-800/30 bg-red-900/5 px-4 py-3 text-sm font-sans text-red-900"
        >
          {state.formError}
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="block font-sans text-xs font-medium uppercase tracking-[0.12em] text-navy/80 mb-2"
        >
          Email Address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          disabled={isPending}
          defaultValue={state.values?.email ?? ""}
          aria-invalid={Boolean(state.errors?.email?.length)}
          aria-describedby={state.errors?.email ? "email-error" : undefined}
          placeholder="you@example.com"
          className="w-full border border-navy/20 bg-white/80 px-4 py-3 font-sans text-sm text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20 disabled:cursor-not-allowed disabled:opacity-60 transition"
        />
        {state.errors?.email && (
          <p id="email-error" className="mt-1.5 font-sans text-xs text-red-800">
            {state.errors.email[0]}
          </p>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label
            htmlFor="password"
            className="block font-sans text-xs font-medium uppercase tracking-[0.12em] text-navy/80"
          >
            Password
          </label>
        </div>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            disabled={isPending}
            aria-invalid={Boolean(state.errors?.password?.length)}
            aria-describedby={state.errors?.password ? "password-error" : undefined}
            placeholder="Enter your password"
            className="w-full border border-navy/20 bg-white/80 px-4 py-3 pr-16 font-sans text-sm text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20 disabled:cursor-not-allowed disabled:opacity-60 transition"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={isPending}
            className="absolute right-3 top-1/2 -translate-y-1/2 font-sans text-xs font-medium text-teal hover:text-navy transition disabled:opacity-50"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        {state.errors?.password && (
          <p id="password-error" className="mt-1.5 font-sans text-xs text-red-800">
            {state.errors.password[0]}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-gold px-6 py-3.5 font-sans text-sm font-semibold tracking-wide text-navy hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-gold/50 disabled:cursor-not-allowed disabled:opacity-60 transition cursor-pointer"
      >
        {isPending ? "Signing in..." : "Sign in"}
      </button>

      <p className="pt-2 text-center font-sans text-sm text-navy/70">
        New to KNOCKBID?{" "}
        <Link
          href="/register"
          className="font-semibold text-teal underline underline-offset-4 hover:text-navy transition"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
