import { Suspense } from "react";
import type { Metadata } from "next";
import { DiscoverCatalogue } from "@/components/auction/discover-catalogue";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = {
  title: "Discover Lots | KNOCKBID",
  description:
    "Browse live and upcoming auction lots across photography, audio, timepieces, furniture, motorcycles, textiles, and lighting.",
};

interface DiscoverPageProps {
  searchParams: Promise<{ category?: string | string[] }>;
}

async function DiscoverContent({ searchParams }: DiscoverPageProps) {
  const params = await searchParams;
  const rawCategory = Array.isArray(params.category)
    ? params.category[0]
    : params.category;

  return <DiscoverCatalogue initialCategory={rawCategory ?? "All"} />;
}

export default function DiscoverPage({ searchParams }: DiscoverPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-navy">
      <SiteHeader showDiscover />

      <main className="flex-1">
        <Suspense fallback={<DiscoverCatalogue />}>
          <DiscoverContent searchParams={searchParams} />
        </Suspense>
      </main>

      <SiteFooter variant="discover" />
    </div>
  );
}
