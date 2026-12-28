import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { requireUser } from "@/lib/auth/helpers";

async function BuyerGuard({ children }: { children: React.ReactNode }) {
  await requireUser();
  return <>{children}</>;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-navy">
      <SiteHeader showDiscover showDashboardControls fullWidth />
      <Suspense fallback={null}>
        <BuyerGuard>{children}</BuyerGuard>
      </Suspense>
    </div>
  );
}
