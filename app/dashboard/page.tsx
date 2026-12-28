import { BuyerDashboard } from "@/components/dashboard/buyer-dashboard";
import { requireUser } from "@/lib/auth/helpers";

export default async function BuyerDashboardPage() {
  const user = await requireUser();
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
