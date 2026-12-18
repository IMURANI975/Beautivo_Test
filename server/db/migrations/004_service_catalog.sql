-- Seed the service catalog.
--
-- Worker discovery filters by category, and the search query joins through
-- worker_services -> services -> categories. Without services the category
-- filter can never match, so the catalog is part of the baseline schema data.
--
-- Idempotent: uq_services_category_name (category_id, name) plus
-- ON DUPLICATE KEY UPDATE makes re-running safe.

INSERT INTO services (category_id, name, description, base_duration_minutes)
SELECT c.id, s.name, s.description, s.base_duration_minutes
FROM categories c
JOIN (
  SELECT 'Hair' AS category_name, 'Haircut & Styling' AS name, 'Cut, blow-dry, and finish' AS description, 45 AS base_duration_minutes
  UNION ALL SELECT 'Hair', 'Braiding', 'Box braids, cornrows, and twists', 180
  UNION ALL SELECT 'Hair', 'Hair Coloring', 'Full color, highlights, and toning', 120
  UNION ALL SELECT 'Hair', 'Hair Treatment', 'Deep conditioning and repair', 60
  UNION ALL SELECT 'Hair', 'Silk Press', 'Sleek pressed finish on natural hair', 90
  UNION ALL SELECT 'Nails', 'Gel Manicure', 'Long-lasting gel polish manicure', 60
  UNION ALL SELECT 'Nails', 'Classic Pedicure', 'Soak, shape, and polish', 45
  UNION ALL SELECT 'Nails', 'Acrylic Nail Extensions', 'Sculpted acrylic full set', 90
  UNION ALL SELECT 'Nails', 'Nail Art', 'Custom designs and detailing', 30
  UNION ALL SELECT 'Skin', 'Classic Facial', 'Cleanse, exfoliate, and hydrate', 60
  UNION ALL SELECT 'Skin', 'Deep Cleansing Facial', 'Extraction-focused clarifying facial', 75
  UNION ALL SELECT 'Skin', 'Waxing', 'Face and body waxing', 30
  UNION ALL SELECT 'Skin', 'Eyebrow Shaping', 'Brow wax, tint, and shape', 20
  UNION ALL SELECT 'Skin', 'Makeup Application', 'Event and bridal makeup', 60
) s ON s.category_name = c.name
ON DUPLICATE KEY UPDATE
  description = VALUES(description),
  base_duration_minutes = VALUES(base_duration_minutes);
