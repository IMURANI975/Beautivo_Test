ALTER TABLE worker_profiles
  ADD COLUMN IF NOT EXISTS approval_status ENUM('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  ADD COLUMN IF NOT EXISTS approved_by BIGINT UNSIGNED NULL,
  ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP NULL,
  ADD COLUMN IF NOT EXISTS public_reference CHAR(36) NULL,
  ADD CONSTRAINT fk_worker_profiles_approved_by FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
  ADD UNIQUE INDEX uq_worker_profiles_public_reference (public_reference);

UPDATE worker_profiles
SET approval_status = CASE WHEN is_verified = 1 THEN 'APPROVED' ELSE 'PENDING' END,
    is_verified = CASE WHEN is_verified = 1 THEN 1 ELSE 0 END,
    approved_at = CASE WHEN is_verified = 1 THEN COALESCE(approved_at, created_at) ELSE approved_at END;

UPDATE worker_profiles
SET public_reference = UUID()
WHERE public_reference IS NULL;

ALTER TABLE worker_profiles
  MODIFY public_reference CHAR(36) NOT NULL;

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS public_reference CHAR(36) NULL,
  ADD UNIQUE INDEX uq_bookings_public_reference (public_reference);

UPDATE bookings
SET public_reference = UUID()
WHERE public_reference IS NULL;

ALTER TABLE bookings
  MODIFY public_reference CHAR(36) NOT NULL;
