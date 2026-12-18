CREATE TABLE IF NOT EXISTS worker_locations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  worker_profile_id BIGINT UNSIGNED NOT NULL UNIQUE,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  address VARCHAR(255),
  service_area VARCHAR(255),
  google_place_id VARCHAR(255),
  location_type ENUM('salon','home_service','mobile_service') NOT NULL,
  is_public TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_worker_locations_profile
    FOREIGN KEY (worker_profile_id) REFERENCES worker_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
