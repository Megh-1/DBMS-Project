-- Add moderator role to users.role enum
ALTER TABLE `users`
MODIFY `role` ENUM('STUDENT', 'FACULTY', 'STATION_MENTOR', 'ADMIN', 'MODERATOR') NOT NULL;

-- CreateTable
CREATE TABLE `moderator_reports` (
  `id` VARCHAR(191) NOT NULL,
  `reporter_id` VARCHAR(191) NOT NULL,
  `report_type` ENUM('STUDENT', 'FACULTY', 'STATION', 'OPPORTUNITY', 'OTHER') NOT NULL,
  `target_id` VARCHAR(191) NULL,
  `description` TEXT NOT NULL,
  `status` ENUM('PENDING', 'REVIEWED', 'RESOLVED') NOT NULL DEFAULT 'PENDING',
  `reviewed_by_id` VARCHAR(191) NULL,
  `resolution_note` TEXT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,

  INDEX `moderator_reports_reporter_id_idx`(`reporter_id`),
  INDEX `moderator_reports_reviewed_by_id_idx`(`reviewed_by_id`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `moderator_reports`
ADD CONSTRAINT `moderator_reports_reporter_id_fkey`
FOREIGN KEY (`reporter_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `moderator_reports`
ADD CONSTRAINT `moderator_reports_reviewed_by_id_fkey`
FOREIGN KEY (`reviewed_by_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
