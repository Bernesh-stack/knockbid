import { requireRole } from "@/lib/auth/helpers";

export default async function SellerDashboardPage() {
  const user = await requireRole("SELLER");

  return (
    <main className="px-6 md:px-16 py-16">
      <p className="font-sans text-xs uppercase tracking-[0.25em] text-teal mb-3">
        Seller Workspace
      </p>
      <h1 className="font-display text-4xl text-navy">
        Seller Dashboard
      </h1>
      <p className="mt-3 font-sans text-sm text-navy/70">
        Signed in as <span className="font-semibold text-navy">{user.name ?? user.email}</span> ({user.email}).
      </p>
    </main>
  );
}
