-- CreateTable
CREATE TABLE "PageHero" (
    "id" UUID NOT NULL,
    "page" TEXT NOT NULL,
    "image" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PageHero_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PageHero_page_key" ON "PageHero"("page");
