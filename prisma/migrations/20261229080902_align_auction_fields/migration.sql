/*
  Warnings:

  - You are about to drop the column `bidIncrement` on the `Auction` table. All the data in the column will be lost.
  - You are about to drop the column `endsAt` on the `Auction` table. All the data in the column will be lost.
  - You are about to drop the column `startsAt` on the `Auction` table. All the data in the column will be lost.
  - Added the required column `endAt` to the `Auction` table without a default value. This is not possible if the table is not empty.
  - Added the required column `minimumIncrement` to the `Auction` table without a default value. This is not possible if the table is not empty.
  - Added the required column `startAt` to the `Auction` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Auction_status_endsAt_idx";

-- AlterTable
ALTER TABLE "Auction" DROP COLUMN "bidIncrement",
DROP COLUMN "endsAt",
DROP COLUMN "startsAt",
ADD COLUMN     "endAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "minimumIncrement" INTEGER NOT NULL,
ADD COLUMN     "startAt" TIMESTAMP(3) NOT NULL;

-- CreateIndex
CREATE INDEX "Auction_status_endAt_idx" ON "Auction"("status", "endAt");

-- CreateIndex
CREATE INDEX "Auction_productId_idx" ON "Auction"("productId");
