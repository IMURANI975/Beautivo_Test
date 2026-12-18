-- Convert legacy USD-denominated amounts at the agreed rate of 1 USD = 1,400 RWF.
ALTER TABLE worker_profiles
  MODIFY COLUMN home_service_fee DECIMAL(14,0) NOT NULL DEFAULT 0;

ALTER TABLE worker_services
  MODIFY COLUMN price DECIMAL(14,0) NOT NULL;

ALTER TABLE bookings
  MODIFY COLUMN service_price DECIMAL(14,0) NOT NULL,
  MODIFY COLUMN home_service_fee DECIMAL(14,0) NOT NULL DEFAULT 0,
  MODIFY COLUMN total_amount DECIMAL(14,0) NOT NULL;

ALTER TABLE booking_items
  MODIFY COLUMN service_price DECIMAL(14,0) NOT NULL;

ALTER TABLE payments
  MODIFY COLUMN amount DECIMAL(14,0) NOT NULL,
  MODIFY COLUMN currency VARCHAR(10) NOT NULL DEFAULT 'RWF';

UPDATE worker_profiles
SET home_service_fee = ROUND(home_service_fee * 1400, 0);

UPDATE worker_services
SET price = ROUND(price * 1400, 0);

UPDATE bookings
SET service_price = ROUND(service_price * 1400, 0),
    home_service_fee = ROUND(home_service_fee * 1400, 0),
    total_amount = ROUND(total_amount * 1400, 0);

UPDATE booking_items
SET service_price = ROUND(service_price * 1400, 0);

UPDATE payments
SET amount = ROUND(amount * 1400, 0),
    currency = 'RWF'
WHERE currency = 'USD';
