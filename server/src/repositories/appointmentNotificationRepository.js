import { getPool } from '../config/database.js';

export async function queueBookingNotifications(connection, booking) {
  await connection.query(
    `INSERT IGNORE INTO notifications (user_id, type, title, message, metadata, dedupe_key)
     VALUES
       (?, 'booking', 'Booking request sent', ?, ?, ?),
       (?, 'booking', 'New booking request', ?, ?, ?)`,
    [
      booking.customer_id,
      `Your booking request ${booking.publicReference} has been sent to ${booking.worker_name}.`,
      JSON.stringify({ bookingReference: booking.publicReference }),
      `booking:${booking.id}:customer`,
      booking.worker_user_id,
      `New booking request ${booking.publicReference} from ${booking.customer_name} for ${booking.scheduled_date} at ${booking.start_time}.`,
      JSON.stringify({ bookingReference: booking.publicReference }),
      `booking:${booking.id}:worker`,
    ]
  );

  await connection.query(
    `INSERT IGNORE INTO appointment_notification_jobs
       (booking_id, recipient_user_id, job_type, available_at)
     VALUES (?, ?, 'booking_confirmation', NOW()),
            (?, ?, 'worker_new_booking', NOW())`,
    [booking.id, booking.customer_id, booking.id, booking.worker_user_id]
  );

  await connection.query(
    `INSERT IGNORE INTO appointment_notification_jobs
       (booking_id, recipient_user_id, job_type, available_at)
     SELECT ?, ?, 'reminder_24h', DATE_SUB(TIMESTAMP(?, ?), INTERVAL 24 HOUR)
     WHERE TIMESTAMP(?, ?) >= DATE_ADD(NOW(), INTERVAL 24 HOUR)`,
    [
      booking.id,
      booking.customer_id,
      booking.scheduled_date,
      booking.start_time,
      booking.scheduled_date,
      booking.start_time,
    ]
  );
  await connection.query(
    `INSERT IGNORE INTO appointment_notification_jobs
       (booking_id, recipient_user_id, job_type, available_at)
     SELECT ?, ?, 'reminder_24h', DATE_SUB(TIMESTAMP(?, ?), INTERVAL 24 HOUR)
     WHERE TIMESTAMP(?, ?) >= DATE_ADD(NOW(), INTERVAL 24 HOUR)`,
    [
      booking.id,
      booking.worker_user_id,
      booking.scheduled_date,
      booking.start_time,
      booking.scheduled_date,
      booking.start_time,
    ]
  );
  await connection.query(
    `INSERT IGNORE INTO appointment_notification_jobs
       (booking_id, recipient_user_id, job_type, available_at)
     SELECT ?, ?, 'reminder_1h', DATE_SUB(TIMESTAMP(?, ?), INTERVAL 1 HOUR)
     WHERE TIMESTAMP(?, ?) >= DATE_ADD(NOW(), INTERVAL 1 HOUR)`,
    [
      booking.id,
      booking.customer_id,
      booking.scheduled_date,
      booking.start_time,
      booking.scheduled_date,
      booking.start_time,
    ]
  );
  await connection.query(
    `INSERT IGNORE INTO appointment_notification_jobs
       (booking_id, recipient_user_id, job_type, available_at)
     SELECT ?, ?, 'reminder_1h', DATE_SUB(TIMESTAMP(?, ?), INTERVAL 1 HOUR)
     WHERE TIMESTAMP(?, ?) >= DATE_ADD(NOW(), INTERVAL 1 HOUR)`,
    [
      booking.id,
      booking.worker_user_id,
      booking.scheduled_date,
      booking.start_time,
      booking.scheduled_date,
      booking.start_time,
    ]
  );
}

export async function findDueAppointmentNotificationJobIds(limit = 25) {
  const [rows] = await getPool().query(
    `SELECT id
     FROM appointment_notification_jobs
     WHERE (status = 'pending' AND available_at <= NOW())
        OR (status = 'processing' AND locked_until < NOW())
     ORDER BY
       CASE WHEN job_type IN ('booking_confirmation', 'worker_new_booking') THEN 0 ELSE 1 END,
       available_at,
       id
     LIMIT ?`,
    [limit]
  );
  return rows.map((row) => row.id);
}

export async function claimAppointmentNotificationJob(id) {
  const [result] = await getPool().query(
    `UPDATE appointment_notification_jobs
     SET status = 'processing',
         locked_until = DATE_ADD(NOW(), INTERVAL 5 MINUTE),
         attempt_count = attempt_count + 1
     WHERE id = ?
       AND ((status = 'pending' AND available_at <= NOW())
         OR (status = 'processing' AND locked_until < NOW()))`,
    [id]
  );
  return result.affectedRows === 1;
}

export async function getAppointmentNotificationJob(id) {
  const [rows] = await getPool().query(
    `SELECT j.*,
       b.status AS booking_status,
       b.public_reference AS booking_reference,
       DATE_FORMAT(b.scheduled_date, '%Y-%m-%d') AS scheduled_date,
       DATE_FORMAT(b.start_time, '%H:%i') AS start_time,
       b.total_amount,
       customer.email AS customer_email,
       customer.first_name AS customer_first_name,
       worker_user.email AS worker_email,
       worker_user.first_name AS worker_first_name,
       worker_user.last_name AS worker_last_name,
       CASE
         WHEN j.recipient_user_id = b.customer_id THEN 'customer'
         ELSE 'worker'
       END AS recipient_role,
       worker_profile.salon_name,
       (SELECT bi.service_name
        FROM booking_items bi
        WHERE bi.booking_id = b.id
        ORDER BY bi.id
        LIMIT 1) AS service_name,
       CONCAT_WS(' ', customer.first_name, customer.last_name) AS customer_name
     FROM appointment_notification_jobs j
     JOIN bookings b ON b.id = j.booking_id
     JOIN users customer ON customer.id = b.customer_id
     JOIN worker_profiles worker_profile ON worker_profile.id = b.worker_profile_id
     JOIN users worker_user ON worker_user.id = worker_profile.user_id
     WHERE j.id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

export async function markAppointmentNotificationJobSent(id) {
  await getPool().query(
    `UPDATE appointment_notification_jobs
     SET status = 'sent', sent_at = NOW(), locked_until = NULL, last_error = NULL
     WHERE id = ? AND status = 'processing'`,
    [id]
  );
}

export async function markAppointmentNotificationJobSkipped(id) {
  await getPool().query(
    `UPDATE appointment_notification_jobs
     SET status = 'skipped', locked_until = NULL
     WHERE id = ? AND status = 'processing'`,
    [id]
  );
}

export async function retryAppointmentNotificationJob(id, error) {
  await getPool().query(
    `UPDATE appointment_notification_jobs
     SET status = 'pending',
         available_at = DATE_ADD(NOW(), INTERVAL 5 MINUTE),
         locked_until = NULL,
         last_error = ?
     WHERE id = ? AND status = 'processing'`,
    [String(error.message || error).slice(0, 2000), id]
  );
}
