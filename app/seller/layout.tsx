import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SellerSidebar } from "@/components/seller/seller-sidebar";
import { requireUser } from "@/lib/auth/helpers";

async function SellerGuard({ children }: { children: React.ReactNode }) {
  await requireUser();
  return <>{children}</>;
}

function SidebarFallback() {
  return (
    <aside className="sticky top-14 z-30 w-full shrink-0 border-b border-navy/10 bg-[#FAF6F0] lg:w-56 lg:self-start lg:h-[calc(100vh-3.5rem)] lg:border-b-0 lg:border-r" />
  );
}

export default function SellerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-navy">
      <SiteHeader showDiscover showDashboardControls fullWidth />
      <div className="flex flex-1 flex-col lg:flex-row">
        <Suspense fallback={<SidebarFallback />}>
          <SellerSidebar />
        </Suspense>
        <main className="flex-1 bg-ivory px-6 py-10 md:px-10 lg:px-14 lg:py-12 min-w-0">
          <div className="mx-auto max-w-5xl">
            <Suspense fallback={null}>
              <SellerGuard>{children}</SellerGuard>
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
