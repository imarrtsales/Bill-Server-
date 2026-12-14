-- Batches of an item, each with its own stock (batch no + stock).
CREATE TABLE `item_batches` (
    `id` VARCHAR(191) NOT NULL,
    `itemId` VARCHAR(191) NOT NULL,
    `batchNo` VARCHAR(100) NOT NULL,
    `stockQty` DECIMAL(15, 3) NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `item_batches_itemId_batchNo_key`(`itemId`, `batchNo`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `item_batches` ADD CONSTRAINT `item_batches_itemId_fkey` FOREIGN KEY (`itemId`) REFERENCES `items`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- A sale line can name the batch it was sold from.
ALTER TABLE `invoice_items` ADD COLUMN `batchId` VARCHAR(191) NULL;
CREATE INDEX `invoice_items_batchId_idx` ON `invoice_items`(`batchId`);
ALTER TABLE `invoice_items` ADD CONSTRAINT `invoice_items_batchId_fkey` FOREIGN KEY (`batchId`) REFERENCES `item_batches`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
