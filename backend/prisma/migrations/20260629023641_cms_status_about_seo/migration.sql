/*
  Warnings:

  - You are about to drop the column `isActive` on the `BikeBrand` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `BikeModel` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `Blog` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `BlogCategory` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `CarBrand` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `CarModel` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `FAQ` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `Founder` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `Gallery` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `GalleryCategory` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `HeroSlide` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `Offer` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `Package` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `Service` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `ServiceCategory` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `SocialMedia` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `TeamMember` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `Testimonial` table. All the data in the column will be lost.
  - You are about to drop the column `metaDescription` on the `WebsiteSettings` table. All the data in the column will be lost.
  - You are about to drop the column `metaTitle` on the `WebsiteSettings` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "PublishStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- DropIndex
DROP INDEX "BikeBrand_isActive_order_idx";

-- DropIndex
DROP INDEX "Blog_isActive_publishedAt_idx";

-- DropIndex
DROP INDEX "BlogCategory_isActive_order_idx";

-- DropIndex
DROP INDEX "CarBrand_isActive_order_idx";

-- DropIndex
DROP INDEX "FAQ_isActive_order_idx";

-- DropIndex
DROP INDEX "Founder_isActive_order_idx";

-- DropIndex
DROP INDEX "Gallery_type_isActive_idx";

-- DropIndex
DROP INDEX "GalleryCategory_isActive_order_idx";

-- DropIndex
DROP INDEX "HeroSlide_isActive_order_idx";

-- DropIndex
DROP INDEX "Offer_isActive_validFrom_validTo_idx";

-- DropIndex
DROP INDEX "Package_isActive_idx";

-- DropIndex
DROP INDEX "Service_isActive_order_idx";

-- DropIndex
DROP INDEX "ServiceCategory_isActive_order_idx";

-- DropIndex
DROP INDEX "SocialMedia_isActive_order_idx";

-- DropIndex
DROP INDEX "TeamMember_isActive_order_idx";

-- DropIndex
DROP INDEX "Testimonial_isActive_order_idx";

-- AlterTable
ALTER TABLE "BikeBrand" DROP COLUMN "isActive",
ADD COLUMN     "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED';

-- AlterTable
ALTER TABLE "BikeModel" DROP COLUMN "isActive",
ADD COLUMN     "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED';

-- AlterTable
ALTER TABLE "Blog" DROP COLUMN "isActive",
ADD COLUMN     "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED';

-- AlterTable
ALTER TABLE "BlogCategory" DROP COLUMN "isActive",
ADD COLUMN     "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED';

-- AlterTable
ALTER TABLE "CarBrand" DROP COLUMN "isActive",
ADD COLUMN     "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED';

-- AlterTable
ALTER TABLE "CarModel" DROP COLUMN "isActive",
ADD COLUMN     "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED';

-- AlterTable
ALTER TABLE "FAQ" DROP COLUMN "isActive",
ADD COLUMN     "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED';

-- AlterTable
ALTER TABLE "Founder" DROP COLUMN "isActive",
ADD COLUMN     "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED';

-- AlterTable
ALTER TABLE "Gallery" DROP COLUMN "isActive",
ADD COLUMN     "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED';

-- AlterTable
ALTER TABLE "GalleryCategory" DROP COLUMN "isActive",
ADD COLUMN     "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED';

-- AlterTable
ALTER TABLE "HeroSlide" DROP COLUMN "isActive",
ADD COLUMN     "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED';

-- AlterTable
ALTER TABLE "Offer" DROP COLUMN "isActive",
ADD COLUMN     "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED';

-- AlterTable
ALTER TABLE "Package" DROP COLUMN "isActive",
ADD COLUMN     "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED';

-- AlterTable
ALTER TABLE "Service" DROP COLUMN "isActive",
ADD COLUMN     "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED';

-- AlterTable
ALTER TABLE "ServiceCategory" DROP COLUMN "isActive",
ADD COLUMN     "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED';

-- AlterTable
ALTER TABLE "SocialMedia" DROP COLUMN "isActive",
ADD COLUMN     "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED';

-- AlterTable
ALTER TABLE "TeamMember" DROP COLUMN "isActive",
ADD COLUMN     "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED';

-- AlterTable
ALTER TABLE "Testimonial" DROP COLUMN "isActive",
ADD COLUMN     "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED';

-- AlterTable
ALTER TABLE "WebsiteSettings" DROP COLUMN "metaDescription",
DROP COLUMN "metaTitle";

-- CreateTable
CREATE TABLE "SeoSettings" (
    "id" UUID NOT NULL,
    "metaTitle" TEXT,
    "metaDescription" TEXT,
    "metaKeywords" TEXT,
    "ogTitle" TEXT,
    "ogDescription" TEXT,
    "ogImage" TEXT,
    "twitterCard" TEXT,
    "canonicalUrl" TEXT,
    "robotsTxt" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SeoSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AboutContent" (
    "id" UUID NOT NULL,
    "heading" TEXT,
    "subheading" TEXT,
    "missionTitle" TEXT,
    "missionText" TEXT,
    "visionTitle" TEXT,
    "visionText" TEXT,
    "image" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AboutContent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BikeBrand_status_order_idx" ON "BikeBrand"("status", "order");

-- CreateIndex
CREATE INDEX "Blog_status_publishedAt_idx" ON "Blog"("status", "publishedAt");

-- CreateIndex
CREATE INDEX "BlogCategory_status_order_idx" ON "BlogCategory"("status", "order");

-- CreateIndex
CREATE INDEX "CarBrand_status_order_idx" ON "CarBrand"("status", "order");

-- CreateIndex
CREATE INDEX "FAQ_status_order_idx" ON "FAQ"("status", "order");

-- CreateIndex
CREATE INDEX "Founder_status_order_idx" ON "Founder"("status", "order");

-- CreateIndex
CREATE INDEX "Gallery_type_status_idx" ON "Gallery"("type", "status");

-- CreateIndex
CREATE INDEX "GalleryCategory_status_order_idx" ON "GalleryCategory"("status", "order");

-- CreateIndex
CREATE INDEX "HeroSlide_status_order_idx" ON "HeroSlide"("status", "order");

-- CreateIndex
CREATE INDEX "Offer_status_validFrom_validTo_idx" ON "Offer"("status", "validFrom", "validTo");

-- CreateIndex
CREATE INDEX "Package_status_idx" ON "Package"("status");

-- CreateIndex
CREATE INDEX "Service_status_order_idx" ON "Service"("status", "order");

-- CreateIndex
CREATE INDEX "ServiceCategory_status_order_idx" ON "ServiceCategory"("status", "order");

-- CreateIndex
CREATE INDEX "SocialMedia_status_order_idx" ON "SocialMedia"("status", "order");

-- CreateIndex
CREATE INDEX "TeamMember_status_order_idx" ON "TeamMember"("status", "order");

-- CreateIndex
CREATE INDEX "Testimonial_status_order_idx" ON "Testimonial"("status", "order");
