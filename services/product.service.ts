import { prisma } from "@/lib/db/prisma";

export async function listMyProducts(sellerId: string) {
  return prisma.product.findMany({
    where: { sellerId },
    include: {
      category: true,
      _count: { select: { auctions: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function listAuctionableProducts(sellerId: string) {
  return prisma.product.findMany({
    where: {
      sellerId,
      auctions: { none: { status: { in: ["SCHEDULED", "ACTIVE"] } } },
    },
    select: {
      id: true,
      title: true,
      condition: true,
      imagePaths: true,
      category: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getOwnedProduct(id: string, sellerId: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      _count: { select: { auctions: true } },
    },
  });
  if (!product) throw new Error("Product not found");
  if (product.sellerId !== sellerId) throw new Error("Forbidden");
  return product;
}

export async function getSellerDashboardStats(sellerId: string) {
  const [totalProducts, activeAuctions, scheduledAuctions, completedAuctions] =
    await Promise.all([
      prisma.product.count({ where: { sellerId } }),
      prisma.auction.count({ where: { sellerId, status: "ACTIVE" } }),
      prisma.auction.count({ where: { sellerId, status: "SCHEDULED" } }),
      prisma.auction.count({ where: { sellerId, status: "COMPLETED" } }),
    ]);

  return {
    totalProducts,
    activeAuctions,
    scheduledAuctions,
    completedAuctions,
  };
}

export async function createProduct(
  sellerId: string,
  data: {
    title: string;
    description: string;
    condition: string;
    categoryId: string;
    imagePaths: string[];
  }
) {
  return prisma.product.create({
    data: {
      ...data,
      sellerId,
    },
  });
}

export async function updateProduct(
  id: string,
  sellerId: string,
  data: Partial<{
    title: string;
    description: string;
    condition: string;
    categoryId: string;
    imagePaths: string[];
  }>
) {
  await getOwnedProduct(id, sellerId);
  return prisma.product.update({
    where: { id },
    data,
  });
}

export async function deleteProduct(id: string, sellerId: string) {
  await getOwnedProduct(id, sellerId);

  const active = await prisma.auction.findFirst({
    where: {
      productId: id,
      status: { in: ["SCHEDULED", "ACTIVE"] },
    },
    select: { id: true },
  });

  if (active) {
    throw new Error(
      "Cannot delete a product with a scheduled or active auction."
    );
  }

  return prisma.product.delete({
    where: { id },
  });
}
