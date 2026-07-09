-- AlterTable
ALTER TABLE "Gallery" DROP COLUMN "brandModel",
DROP COLUMN "caption",
DROP COLUMN "image",
ALTER COLUMN "title" SET NOT NULL,
ALTER COLUMN "afterImage" SET NOT NULL;

