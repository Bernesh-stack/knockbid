import { BuyerDashboard } from "@/components/dashboard/buyer-dashboard";
import { requireRole } from "@/lib/auth/helpers";

export default async function BuyerDashboardPage() {
  const user = await requireRole("BUYER");
  const fullName = user.name ?? user.email ?? "Collector";
  const firstName = fullName.split(/\s+/)[0] ?? fullName;

  return (
    <BuyerDashboard
      firstName={firstName}
      fullName={fullName}
      email={user.email ?? ""}
    />
  );
}
