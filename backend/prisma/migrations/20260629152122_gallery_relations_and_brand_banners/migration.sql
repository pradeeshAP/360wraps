-- AlterTable
ALTER TABLE "BikeBrand" ADD COLUMN     "banner" TEXT;

-- AlterTable
ALTER TABLE "CarBrand" ADD COLUMN     "banner" TEXT;

-- AlterTable
ALTER TABLE "Gallery" ADD COLUMN     "afterImage" TEXT,
ADD COLUMN     "beforeImage" TEXT,
ADD COLUMN     "bikeBrandId" UUID,
ADD COLUMN     "bikeModelId" UUID,
ADD COLUMN     "carBrandId" UUID,
ADD COLUMN     "carModelId" UUID,
ADD COLUMN     "description" TEXT;

-- CreateIndex
CREATE INDEX "Gallery_bikeBrandId_idx" ON "Gallery"("bikeBrandId");

-- CreateIndex
CREATE INDEX "Gallery_bikeModelId_idx" ON "Gallery"("bikeModelId");

-- CreateIndex
CREATE INDEX "Gallery_carBrandId_idx" ON "Gallery"("carBrandId");

-- CreateIndex
CREATE INDEX "Gallery_carModelId_idx" ON "Gallery"("carModelId");

-- AddForeignKey
ALTER TABLE "Gallery" ADD CONSTRAINT "Gallery_bikeBrandId_fkey" FOREIGN KEY ("bikeBrandId") REFERENCES "BikeBrand"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Gallery" ADD CONSTRAINT "Gallery_bikeModelId_fkey" FOREIGN KEY ("bikeModelId") REFERENCES "BikeModel"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Gallery" ADD CONSTRAINT "Gallery_carBrandId_fkey" FOREIGN KEY ("carBrandId") REFERENCES "CarBrand"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Gallery" ADD CONSTRAINT "Gallery_carModelId_fkey" FOREIGN KEY ("carModelId") REFERENCES "CarModel"("id") ON DELETE SET NULL ON UPDATE CASCADE;
