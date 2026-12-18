ALTER TABLE notifications
  ADD COLUMN IF NOT EXISTS dedupe_key VARCHAR(191) NULL;

CREATE UNIQUE INDEX uq_notifications_user_dedupe
  ON notifications (user_id, dedupe_key);

CREATE INDEX idx_reviews_worker_profile ON reviews (worker_profile_id);
CREATE INDEX idx_reviews_customer ON reviews (customer_id);

CREATE TABLE IF NOT EXISTS appointment_notification_jobs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  booking_id BIGINT UNSIGNED NOT NULL,
  recipient_user_id BIGINT UNSIGNED NOT NULL,
  job_type ENUM('booking_confirmation','worker_new_booking','reminder_24h','reminder_1h') NOT NULL,
  status ENUM('pending','processing','sent','skipped') NOT NULL DEFAULT 'pending',
  available_at DATETIME NOT NULL,
  locked_until DATETIME NULL,
  attempt_count INT UNSIGNED NOT NULL DEFAULT 0,
  last_error TEXT NULL,
  sent_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_appointment_jobs_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  CONSTRAINT fk_appointment_jobs_user FOREIGN KEY (recipient_user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uq_appointment_job_event (booking_id, recipient_user_id, job_type),
  INDEX idx_appointment_jobs_due (status, available_at, locked_until)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS review_photos (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  review_id BIGINT UNSIGNED NOT NULL,
  mime_type VARCHAR(32) NOT NULL,
  image_data MEDIUMBLOB NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_review_photos_review FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
  INDEX idx_review_photos_review (review_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
