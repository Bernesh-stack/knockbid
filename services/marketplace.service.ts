import { prisma } from "@/lib/db/prisma";

export async function listAuctions(params: {
  q?: string;
  category?: string;
  status?: "ACTIVE" | "SCHEDULED" | "COMPLETED";
}) {
  const now = new Date();
  const nowStatus =
    params.status === "ACTIVE"
      ? { startAt: { lte: now }, endAt: { gt: now } }
      : params.status === "SCHEDULED"
      ? { startAt: { gt: now } }
      : params.status === "COMPLETED"
      ? { endAt: { lte: now } }
      : {};

  return prisma.auction.findMany({
    where: {
      status: { in: ["SCHEDULED", "ACTIVE", "COMPLETED"] },
      ...nowStatus,
      product: {
        ...(params.category ? { category: { slug: params.category } } : {}),
        ...(params.q
          ? { OR: [
              { title: { contains: params.q, mode: "insensitive" } },
              { description: { contains: params.q, mode: "insensitive" } },
            ] }
          : {}),
      },
    },
    include: {
      product: { include: { category: true } },
      _count: { select: { bids: true } },
    },
    orderBy: [{ status: "asc" }, { endAt: "asc" }],
    take: 60,
  });
}