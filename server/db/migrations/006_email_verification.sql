-- Existing accounts predate email verification and remain verified.
UPDATE users SET is_verified = 1;

ALTER TABLE users
  ALTER COLUMN is_verified SET DEFAULT 1;

CREATE TABLE IF NOT EXISTS email_verifications (
  user_id BIGINT UNSIGNED PRIMARY KEY,
  otp_hash VARCHAR(255) NOT NULL,
  attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  expires_at DATETIME NOT NULL,
  last_sent_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_email_verifications_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
