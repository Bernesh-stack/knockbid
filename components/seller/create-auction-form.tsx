"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import {
  createAuctionAction,
  type CreateAuctionState,
} from "@/app/seller/auctions/new/actions";
import { formatINR } from "@/lib/data/mock-auctions";
import {
  MAX_AUCTION_DURATION_MINUTES,
  MIN_AUCTION_DURATION_MINUTES,
  createAuctionSchema,
  rupeesToPaise,
} from "@/lib/validation/auction";

export interface EligibleProduct {
  id: string;
  title: string;
  categoryName: string;
  condition: string;
  thumbnailUrl: string;
  shortCode: string;
}

interface CreateAuctionFormProps {
  products: EligibleProduct[];
  defaultStartLocal: string;
  defaultEndLocal: string;
}

const initialState: CreateAuctionState = {};

function toLocalInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatIST(dateStr: string): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  return (
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(d) + " IST"
  );
}

export function CreateAuctionForm({
  products,
  defaultStartLocal,
  defaultEndLocal,
}: CreateAuctionFormProps) {
  const [state, formAction, isPending] = useActionState(
    createAuctionAction,
    initialState
  );

  const [step, setStep] = useState<"details" | "review">("details");
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [startingPrice, setStartingPrice] = useState("");
  const [minimumIncrement, setMinimumIncrement] = useState("500");
  const [startLocal, setStartLocal] = useState(defaultStartLocal);
  const [endLocal, setEndLocal] = useState(defaultEndLocal);
  const [clientErrors, setClientErrors] = useState<
    CreateAuctionState["fieldErrors"]
  >({});

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === productId) ?? null,
    [products, productId]
  );

  const startDate = useMemo(() => new Date(startLocal), [startLocal]);
  const endDate = useMemo(() => new Date(endLocal), [endLocal]);

  const durationMinutes = useMemo(() => {
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      return null;
    }
    return (endDate.getTime() - startDate.getTime()) / 60000;
  }, [startDate, endDate]);

  const durationValid =
    durationMinutes !== null &&
    durationMinutes >= MIN_AUCTION_DURATION_MINUTES &&
    durationMinutes <= MAX_AUCTION_DURATION_MINUTES;

  const startIso = !Number.isNaN(startDate.getTime())
    ? startDate.toISOString()
    : "";
  const endIso = !Number.isNaN(endDate.getTime()) ? endDate.toISOString() : "";

  const applyDurationPreset = (minutes: number) => {
    const base = Number.isNaN(startDate.getTime()) ? new Date() : startDate;
    setEndLocal(toLocalInputValue(new Date(base.getTime() + minutes * 60000)));
  };

  const handleReview = () => {
    const parsed = createAuctionSchema.safeParse({
      productId,
      startingPrice,
      minimumIncrement,
      startAt: startIso,
      endAt: endIso,
    });

    if (!parsed.success) {
      setClientErrors(parsed.error.flatten().fieldErrors);
      return;
    }

    setClientErrors({});
    setStep("review");
  };

  const errors = {
    productId: state.fieldErrors?.productId ?? clientErrors?.productId,
    startingPrice:
      state.fieldErrors?.startingPrice ?? clientErrors?.startingPrice,
    minimumIncrement:
      state.fieldErrors?.minimumIncrement ?? clientErrors?.minimumIncrement,
    startAt: state.fieldErrors?.startAt ?? clientErrors?.startAt,
    endAt: state.fieldErrors?.endAt ?? clientErrors?.endAt,
  };

  if (products.length === 0) {
    return (
      <div className="border border-dashed border-navy/20 bg-white/70 px-6 py-16 text-center">
        <p className="font-display text-2xl text-navy">
          No eligible products to schedule
        </p>
        <p className="mt-2 font-sans text-xs text-navy/65">
          Every product you own either already has a live/scheduled auction or
          you haven&apos;t created a product yet.
        </p>
        <Link
          href="/seller/products/new"
          className="mt-6 inline-block bg-gold px-6 py-2.5 font-sans text-xs font-semibold text-navy hover:opacity-90 transition"
        >
          Create a product
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="space-y-8">
      {/* Hidden fields sent to Server Action with unambiguous ISO UTC dates */}
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="startingPrice" value={startingPrice} />
      <input type="hidden" name="minimumIncrement" value={minimumIncrement} />
      <input type="hidden" name="startAt" value={startIso} />
      <input type="hidden" name="endAt" value={endIso} />

      {/* Step Indicator */}
      <div className="flex items-center gap-6 border-b border-navy/10 pb-4 font-mono text-[10px] uppercase tracking-[0.18em]">
        <button
          type="button"
          onClick={() => setStep("details")}
          className={`cursor-pointer ${
            step === "details"
              ? "font-semibold text-navy"
              : "text-navy/45 hover:text-navy"
          }`}
        >
          01 · Product &amp; Schedule
        </button>
        <span className="text-navy/25" aria-hidden="true">
          /
        </span>
        <span
          className={
            step === "review" ? "font-semibold text-teal" : "text-navy/45"
          }
        >
          02 · Review &amp; Publish
        </span>
      </div>

      {state.error && (
        <div
          role="alert"
          className="border border-rose-800/30 bg-rose-900/5 px-4 py-3 font-sans text-xs text-rose-900"
        >
          {state.error}
        </div>
      )}

      {step === "details" ? (
        <div className="space-y-10">
          {/* 01 Product Selector */}
          <section className="space-y-4">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-navy/55">
              01 · Select Eligible Product
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => {
                const selected = product.id === productId;
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => setProductId(product.id)}
                    aria-pressed={selected}
                    className={`flex items-center gap-3.5 border p-3 text-left transition cursor-pointer ${
                      selected
                        ? "border-teal bg-navy text-ivory"
                        : "border-navy/15 bg-white text-navy hover:border-navy/40"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.thumbnailUrl}
                      alt={product.title}
                      className="h-14 w-16 shrink-0 object-cover bg-navy/10"
                    />
                    <div className="min-w-0">
                      <p
                        className={`font-mono text-[9px] uppercase tracking-[0.14em] ${
                          selected ? "text-gold" : "text-navy/50"
                        }`}
                      >
                        {product.shortCode} · {product.condition}
                      </p>
                      <p className="truncate font-display text-sm font-semibold">
                        {product.title}
                      </p>
                      <p
                        className={`font-sans text-[11px] ${
                          selected ? "text-ivory/75" : "text-navy/60"
                        }`}
                      >
                        {product.categoryName}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
            {errors.productId && (
              <p className="font-sans text-xs text-rose-800">
                {errors.productId[0]}
              </p>
            )}
          </section>

          {/* 02 Pricing */}
          <section className="space-y-4">
            <h2 className="border-b border-navy/10 pb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-navy/55">
              02 · Pricing (INR ₹)
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 max-w-2xl">
              <div>
                <label
                  htmlFor="startingPriceInput"
                  className="mb-2 block font-sans text-xs font-medium text-navy/85"
                >
                  Starting price (₹)
                </label>
                <input
                  id="startingPriceInput"
                  type="number"
                  min="1"
                  step="1"
                  value={startingPrice}
                  onChange={(e) => setStartingPrice(e.target.value)}
                  placeholder="e.g. 20000"
                  className="w-full border border-navy/20 bg-white px-4 py-2.5 font-sans text-sm tabular-nums text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20"
                />
                {errors.startingPrice && (
                  <p className="mt-1.5 font-sans text-xs text-rose-800">
                    {errors.startingPrice[0]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="minimumIncrementInput"
                  className="mb-2 block font-sans text-xs font-medium text-navy/85"
                >
                  Minimum increment (₹)
                </label>
                <input
                  id="minimumIncrementInput"
                  type="number"
                  min="1"
                  step="1"
                  value={minimumIncrement}
                  onChange={(e) => setMinimumIncrement(e.target.value)}
                  placeholder="e.g. 500"
                  className="w-full border border-navy/20 bg-white px-4 py-2.5 font-sans text-sm tabular-nums text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20"
                />
                {errors.minimumIncrement && (
                  <p className="mt-1.5 font-sans text-xs text-rose-800">
                    {errors.minimumIncrement[0]}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* 03 Schedule */}
          <section className="space-y-4">
            <h2 className="border-b border-navy/10 pb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-navy/55">
              03 · Auction Window (5–10 minutes)
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 max-w-2xl">
              <div>
                <label
                  htmlFor="startAtInput"
                  className="mb-2 block font-sans text-xs font-medium text-navy/85"
                >
                  Start time
                </label>
                <input
                  id="startAtInput"
                  type="datetime-local"
                  value={startLocal}
                  onChange={(e) => setStartLocal(e.target.value)}
                  className="w-full border border-navy/20 bg-white px-4 py-2.5 font-mono text-xs text-navy focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20"
                />
                {errors.startAt && (
                  <p className="mt-1.5 font-sans text-xs text-rose-800">
                    {errors.startAt[0]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="endAtInput"
                  className="mb-2 block font-sans text-xs font-medium text-navy/85"
                >
                  End time
                </label>
                <input
                  id="endAtInput"
                  type="datetime-local"
                  value={endLocal}
                  onChange={(e) => setEndLocal(e.target.value)}
                  className="w-full border border-navy/20 bg-white px-4 py-2.5 font-mono text-xs text-navy focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20"
                />
                {errors.endAt && (
                  <p className="mt-1.5 font-sans text-xs text-rose-800">
                    {errors.endAt[0]}
                  </p>
                )}
              </div>
            </div>

            {/* Quick Duration Presets + Live Hint */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-sans text-[11px] text-navy/55">
                Quick duration:
              </span>
              {[5, 7, 8, 10].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => applyDurationPreset(mins)}
                  className="border border-navy/15 bg-white px-2.5 py-1 font-mono text-[11px] text-navy hover:border-teal transition cursor-pointer"
                >
                  {mins} min
                </button>
              ))}
            </div>

            {durationMinutes !== null && (
              <p
                role="status"
                className={`inline-flex items-center gap-2 border px-3.5 py-2 font-sans text-xs ${
                  durationValid
                    ? "border-teal/35 bg-teal/10 text-teal"
                    : "border-rose-800/30 bg-rose-900/5 text-rose-900"
                }`}
              >
                <span className="font-mono font-semibold tabular-nums">
                  {durationMinutes <= 0
                    ? "Invalid window"
                    : `${Math.round(durationMinutes * 10) / 10} min`}
                </span>
                <span>
                  {durationMinutes <= 0
                    ? "End time must be after start time."
                    : durationValid
                      ? "Within the 5–10 minute live auction window."
                      : "Duration must be between 5 and 10 minutes."}
                </span>
              </p>
            )}
          </section>

          <div className="flex items-center justify-between border-t border-navy/10 pt-5 max-w-2xl">
            <Link
              href="/seller/auctions"
              className="font-sans text-xs font-medium text-navy/70 hover:text-navy"
            >
              Cancel
            </Link>
            <button
              type="button"
              onClick={handleReview}
              className="bg-navy px-6 py-2.5 font-sans text-xs font-semibold text-ivory hover:opacity-90 transition cursor-pointer"
            >
              Review auction →
            </button>
          </div>
        </div>
      ) : (
        /* Review Step */
        <section className="max-w-2xl space-y-6 border border-navy/15 bg-white p-6 sm:p-8">
          <div className="border-b border-navy/10 pb-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-teal mb-1">
              Ready to Publish
            </p>
            <h2 className="font-display text-2xl font-medium text-navy">
              Review auction details
            </h2>
          </div>

          {selectedProduct && (
            <div className="flex items-center gap-4 border-b border-navy/10 pb-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedProduct.thumbnailUrl}
                alt={selectedProduct.title}
                className="h-16 w-20 shrink-0 object-cover bg-navy/5"
              />
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-navy/50">
                  {selectedProduct.shortCode} · {selectedProduct.condition}
                </p>
                <p className="font-display text-lg font-semibold text-navy">
                  {selectedProduct.title}
                </p>
                <p className="font-sans text-xs text-navy/60">
                  {selectedProduct.categoryName}
                </p>
              </div>
            </div>
          )}

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs font-sans">
            <div className="border-b border-navy/10 pb-3">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-navy/50">
                Starting Price
              </dt>
              <dd className="mt-1 text-base font-semibold tabular-nums text-navy">
                {formatINR(rupeesToPaise(Number(startingPrice || 0)))}
              </dd>
            </div>
            <div className="border-b border-navy/10 pb-3">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-navy/50">
                Minimum Increment
              </dt>
              <dd className="mt-1 text-base font-semibold tabular-nums text-navy">
                {formatINR(rupeesToPaise(Number(minimumIncrement || 0)))}
              </dd>
            </div>
            <div className="border-b border-navy/10 pb-3">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-navy/50">
                Starts
              </dt>
              <dd className="mt-1 font-mono text-navy">{formatIST(startIso)}</dd>
            </div>
            <div className="border-b border-navy/10 pb-3">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-navy/50">
                Ends ({durationMinutes !== null ? `${Math.round(durationMinutes)} min` : "—"})
              </dt>
              <dd className="mt-1 font-mono text-navy">{formatIST(endIso)}</dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <button
              type="button"
              disabled={isPending}
              onClick={() => setStep("details")}
              className="border border-navy/20 px-4 py-2.5 font-sans text-xs font-medium text-navy hover:border-navy/50 transition cursor-pointer disabled:opacity-60"
            >
              ← Back to edit
            </button>

            <button
              type="submit"
              disabled={isPending}
              className="bg-gold px-6 py-2.5 font-sans text-xs font-semibold text-navy hover:opacity-90 disabled:opacity-60 transition cursor-pointer"
            >
              {isPending ? "Publishing auction..." : "Publish auction"}
            </button>
          </div>
        </section>
      )}
    </form>
  );
}
