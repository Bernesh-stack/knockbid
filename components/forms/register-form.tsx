"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { register, type RegisterState } from "@/app/(auth)/register/actions";

type AccountPreference = "BUYER" | "SELLER";

const initialState: RegisterState = {};

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(register, initialState);
  const [role, setRole] = useState<AccountPreference>("BUYER");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="role" value={role} />

      {state.success && (
        <div
          role="status"
          className="border border-teal/40 bg-teal/10 px-4 py-3 text-sm font-sans text-navy"
        >
          {state.success}{" "}
          <Link
            href="/login"
            className="font-semibold text-teal underline underline-offset-4"
          >
            Go to sign in
          </Link>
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
          htmlFor="name"
          className="block font-sans text-xs font-medium uppercase tracking-[0.12em] text-navy/80 mb-2"
        >
          Full Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          disabled={isPending}
          defaultValue={state.values?.name ?? ""}
          aria-invalid={Boolean(state.errors?.name?.length)}
          aria-describedby={state.errors?.name ? "name-error" : undefined}
          placeholder="Your full name"
          className="w-full border border-navy/20 bg-white/80 px-4 py-3 font-sans text-sm text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20 disabled:cursor-not-allowed disabled:opacity-60 transition"
        />
        {state.errors?.name && (
          <p id="name-error" className="mt-1.5 font-sans text-xs text-red-800">
            {state.errors.name[0]}
          </p>
        )}
      </div>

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

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="password"
            className="block font-sans text-xs font-medium uppercase tracking-[0.12em] text-navy/80 mb-2"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              disabled={isPending}
              aria-invalid={Boolean(state.errors?.password?.length)}
              aria-describedby={
                state.errors?.password ? "password-error" : "password-hint"
              }
              placeholder="Min. 8 chars"
              className="w-full border border-navy/20 bg-white/80 px-4 py-3 pr-14 font-sans text-sm text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20 disabled:cursor-not-allowed disabled:opacity-60 transition"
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
          {state.errors?.password ? (
            <p
              id="password-error"
              className="mt-1.5 font-sans text-xs text-red-800"
            >
              {state.errors.password[0]}
            </p>
          ) : (
            <p id="password-hint" className="mt-1.5 font-sans text-xs text-navy/50">
              At least 8 characters
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="block font-sans text-xs font-medium uppercase tracking-[0.12em] text-navy/80 mb-2"
          >
            Confirm Password
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              disabled={isPending}
              aria-invalid={Boolean(state.errors?.confirmPassword?.length)}
              aria-describedby={
                state.errors?.confirmPassword ? "confirm-error" : undefined
              }
              placeholder="Repeat password"
              className="w-full border border-navy/20 bg-white/80 px-4 py-3 pr-14 font-sans text-sm text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20 disabled:cursor-not-allowed disabled:opacity-60 transition"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              disabled={isPending}
              className="absolute right-3 top-1/2 -translate-y-1/2 font-sans text-xs font-medium text-teal hover:text-navy transition disabled:opacity-50"
            >
              {showConfirmPassword ? "Hide" : "Show"}
            </button>
          </div>
          {state.errors?.confirmPassword && (
            <p
              id="confirm-error"
              className="mt-1.5 font-sans text-xs text-red-800"
            >
              {state.errors.confirmPassword[0]}
            </p>
          )}
        </div>
      </div>

      <fieldset disabled={isPending}>
        <legend className="block font-sans text-xs font-medium uppercase tracking-[0.12em] text-navy/80 mb-2">
          How will you start?
        </legend>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole("BUYER")}
            aria-pressed={role === "BUYER"}
            className={`border px-4 py-3 text-left transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
              role === "BUYER"
                ? "border-teal bg-navy text-ivory"
                : "border-navy/20 bg-white/70 text-navy hover:border-navy/40"
            }`}
          >
            <span className="block font-display text-base font-semibold">
              Buyer
            </span>
            <span
              className={`mt-0.5 block font-sans text-xs ${
                role === "BUYER" ? "text-ivory/75" : "text-navy/60"
              }`}
            >
              Bid on live auctions
            </span>
          </button>

          <button
            type="button"
            onClick={() => setRole("SELLER")}
            aria-pressed={role === "SELLER"}
            className={`border px-4 py-3 text-left transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
              role === "SELLER"
                ? "border-teal bg-navy text-ivory"
                : "border-navy/20 bg-white/70 text-navy hover:border-navy/40"
            }`}
          >
            <span className="block font-display text-base font-semibold">
              Seller
            </span>
            <span
              className={`mt-0.5 block font-sans text-xs ${
                role === "SELLER" ? "text-ivory/75" : "text-navy/60"
              }`}
            >
              List items for auction
            </span>
          </button>
        </div>
        <p className="mt-2 font-sans text-xs text-navy/55">
          You can both buy and sell with one account — this only sets your
          starting preference.
        </p>
        {state.errors?.role && (
          <p className="mt-1.5 font-sans text-xs text-red-800">
            {state.errors.role[0]}
          </p>
        )}
      </fieldset>

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-gold px-6 py-3.5 font-sans text-sm font-semibold tracking-wide text-navy hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-gold/50 disabled:cursor-not-allowed disabled:opacity-60 transition cursor-pointer"
      >
        {isPending ? "Creating account..." : "Create account"}
      </button>

      <p className="pt-2 text-center font-sans text-sm text-navy/70">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-teal underline underline-offset-4 hover:text-navy transition"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
