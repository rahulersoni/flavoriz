-- AlterTable
ALTER TABLE `categories` ADD COLUMN `thumbnailId` INTEGER NULL;

-- CreateIndex
CREATE INDEX `categories_thumbnailId_idx` ON `categories`(`thumbnailId`);

-- AddForeignKey
ALTER TABLE `categories` ADD CONSTRAINT `categories_thumbnailId_fkey` FOREIGN KEY (`thumbnailId`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
