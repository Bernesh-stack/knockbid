import Image from "next/image";
import Link from "next/link";
import { CountdownTimer } from "@/components/auction/countdown-timer";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import {
  HERO_LOT,
  LANDING_LIVE_LOTS,
  formatINR,
} from "@/lib/data/mock-auctions";

const HOW_IT_WORKS_STEPS = [
  {
    number: "01",
    title: "Inspect the lot",
    description:
      "Review high-resolution studio photographs, condition notes, and seller details.",
  },
  {
    number: "02",
    title: "Bid in real time",
    description:
      "Enter increments during the 5 to 10 minute IST window with immediate outbid updates.",
  },
  {
    number: "03",
    title: "Check the result",
    description: "See the final bid and your result in My bids.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-navy">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-7xl px-6 md:px-12 py-12 md:py-16 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy */}
            <div className="lg:col-span-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-navy/55 mb-5">
                The Evening Sale / {HERO_LOT.lotNumber}
              </p>

              <h1 className="font-display text-5xl sm:text-6xl font-medium leading-[1.06] tracking-tight text-navy">
                The next bid
                <br />
                could be <span className="italic font-normal">yours.</span>
              </h1>

              <p className="mt-6 max-w-sm font-sans text-sm leading-relaxed text-navy/70">
                Discover objects from across India in live auctions lasting 5 to
                10 minutes.
              </p>

              <Link
                href="/discover"
                className="mt-8 inline-flex items-center gap-2 bg-gold px-6 py-3 font-sans text-xs font-semibold text-navy hover:opacity-90 transition"
              >
                Browse auctions <span aria-hidden="true">→</span>
              </Link>
            </div>

            {/* Right Featured Photograph */}
            <div className="lg:col-span-7">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-navy">
                <Image
                  src={HERO_LOT.image}
                  alt={HERO_LOT.imageAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover"
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-sans">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-navy/50">
                    {HERO_LOT.lotNumber}
                  </span>
                  <span className="font-display font-medium text-navy">
                    {HERO_LOT.title}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-navy/75">
                  <span>
                    Current bid{" "}
                    <strong className="font-semibold tabular-nums text-navy">
                      {formatINR(HERO_LOT.currentBidPaise)}
                    </strong>
                  </span>
                  <span
                    className="inline-flex items-center gap-1.5 font-mono text-[10px] text-navy/60"
                    aria-label="Time remaining"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-teal"
                      aria-hidden="true"
                    />
                    <CountdownTimer
                      initialSeconds={HERO_LOT.initialSecondsLeft}
                    />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Evening Catalogue — Live Now */}
        <section
          id="live-now"
          className="border-t border-navy/10 bg-ivory py-16 md:py-24"
        >
          <div className="mx-auto max-w-7xl px-6 md:px-12">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-navy/50 mb-2">
                  Evening Catalogue
                </p>
                <h2 className="font-display text-3xl md:text-4xl font-medium tracking-tight text-navy">
                  Live now
                </h2>
              </div>

              <Link
                href="/discover"
                className="font-sans text-xs font-semibold text-navy/85 hover:text-teal transition"
              >
                View all 8 lots →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {LANDING_LIVE_LOTS.map((lot) => (
                <article key={lot.id} className="group flex flex-col">
                  <Link href="/discover" className="flex flex-col h-full">
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-navy/5">
                      <Image
                        src={lot.image}
                        alt={lot.imageAlt}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="mt-3.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-navy/55">
                      <span>{lot.lotNumber}</span>
                      <CountdownTimer
                        initialSeconds={lot.initialSecondsLeft}
                        className="font-medium text-navy/70"
                      />
                    </div>

                    <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-navy group-hover:text-teal transition">
                      {lot.title}
                    </h3>

                    <p className="mt-1 font-sans text-xs text-navy/60">
                      {lot.category} · {lot.city}
                    </p>

                    <div className="mt-auto pt-4 border-b border-navy/15 pb-3">
                      <span className="font-sans text-sm font-semibold tabular-nums text-navy">
                        {formatINR(lot.currentBidPaise)}
                      </span>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works — 3 Column Editorial Strip */}
        <section
          id="how-it-works"
          className="border-t border-navy/10 bg-[#FAF6F0] py-16 md:py-20"
        >
          <div className="mx-auto max-w-7xl px-6 md:px-12">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-navy/10">
              {HOW_IT_WORKS_STEPS.map((step, index) => (
                <div
                  key={step.number}
                  className={
                    index === 0
                      ? "md:pr-10"
                      : index === 1
                        ? "md:px-10"
                        : "md:pl-10"
                  }
                >
                  <p className="font-mono text-[10px] tracking-[0.16em] text-navy/45 mb-3">
                    {step.number}
                  </p>
                  <h3 className="font-display text-2xl font-medium text-navy">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 max-w-xs font-sans text-xs leading-relaxed text-navy/65">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Dual-Role Registration CTA Banner */}
        <section className="bg-navy text-ivory py-16 md:py-20">
          <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 md:px-12 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold mb-4">
                Single Account · Buyer &amp; Seller
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-medium leading-[1.08] text-ivory">
                Register once to bid or
                <br />
                consign.
              </h2>
              <p className="mt-4 max-w-md font-sans text-xs leading-relaxed text-ivory/70">
                One KNOCKBID profile lets you compete in live rooms and list
                objects for the evening catalogue.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/register"
                className="bg-gold px-6 py-3 font-sans text-xs font-semibold text-navy hover:opacity-90 transition"
              >
                Create account
              </Link>
              <Link
                href="/login"
                className="border border-ivory/30 px-6 py-3 font-sans text-xs font-medium text-ivory hover:border-ivory transition"
              >
                Sign in
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
