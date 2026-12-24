import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { requireRole } from "@/lib/auth/helpers";

async function SellerGuard({ children }: { children: React.ReactNode }) {
  await requireRole("SELLER");
  return <>{children}</>;
}

export default function SellerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-ivory text-navy">
      <SiteHeader />
      <Suspense fallback={null}>
        <SellerGuard>{children}</SellerGuard>
      </Suspense>
    </div>
  );
}
