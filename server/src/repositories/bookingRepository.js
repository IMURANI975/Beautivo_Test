import { getPool } from '../config/database.js';

// Shared projection so every booking response carries the names the UI needs
// to render a useful card instead of a bare booking id.
const bookingSelect = `
  SELECT b.public_reference,
    b.status,
    b.payment_status,
    b.service_type,
    b.scheduled_date,
    b.start_time,
    b.end_time,
    b.service_price,
    b.home_service_fee,
    b.total_amount,
    b.notes,
    b.created_at,
    b.updated_at,
    a.address_line1,
    a.address_line2,
    a.city AS address_city,
    a.state AS address_state,
    a.postal_code AS address_postal_code,
    a.country AS address_country,
    cu.first_name AS customer_first_name,
    cu.last_name AS customer_last_name,
    cu.email AS customer_email,
    wu.first_name AS worker_first_name,
    wu.last_name AS worker_last_name,
    wu.email AS worker_email,
    wp.salon_name AS worker_salon_name,
    wp.profile_photo_url AS worker_photo_url,
    wp.public_reference AS worker_public_reference,
    (SELECT bi.service_name FROM booking_items bi WHERE bi.booking_id = b.id ORDER BY bi.id LIMIT 1) AS service_name
  FROM bookings b
  LEFT JOIN addresses a ON a.id = b.address_id
  JOIN users cu ON cu.id = b.customer_id
  JOIN worker_profiles wp ON wp.id = b.worker_profile_id
  JOIN users wu ON wu.id = wp.user_id
`;

export async function getBookingById(id) {
  const [rows] = await getPool().query(`${bookingSelect} WHERE b.id = ? LIMIT 1`, [id]);
  return rows[0] || null;
}

export async function getBookingByPublicReference(publicReference) {
  const [rows] = await getPool().query(
    `${bookingSelect} WHERE b.public_reference = ? LIMIT 1`,
    [publicReference]
  );
  return rows[0] || null;
}

export async function getBookingsByWorker(workerProfileId, status) {
  const params = [workerProfileId];
  let query = `${bookingSelect} WHERE b.worker_profile_id = ?`;
  if (status) {
    query += ` AND b.status = ?`;
    params.push(status);
  }
  query += ` ORDER BY b.scheduled_date, b.start_time`;
  const [rows] = await getPool().query(query, params);
  return rows;
}

export async function getBookingsByCustomer(customerId, status) {
  const params = [customerId];
  let query = `${bookingSelect} WHERE b.customer_id = ?`;
  if (status) {
    query += ` AND b.status = ?`;
    params.push(status);
  }
  query += ` ORDER BY b.scheduled_date DESC, b.start_time DESC`;
  const [rows] = await getPool().query(query, params);
  return rows;
}

async function getBookingHistory(ownerColumn, ownerId, { status, limit, offset }) {
  const params = [ownerId];
  let where = `WHERE b.${ownerColumn} = ?`;
  if (status) {
    where += ' AND b.status = ?';
    params.push(status);
  }

  const [countRows] = await getPool().query(
    `SELECT COUNT(*) AS total FROM bookings b ${where}`,
    params
  );
  const [rows] = await getPool().query(
    `${bookingSelect}
     ${where}
     ORDER BY b.scheduled_date DESC, b.start_time DESC, b.id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  return { bookings: rows, total: Number(countRows[0].total) };
}

export async function getCustomerBookingHistory(customerId, options) {
  return getBookingHistory('customer_id', customerId, options);
}

export async function getWorkerBookingHistory(workerProfileId, options) {
  return getBookingHistory('worker_profile_id', workerProfileId, options);
}

export async function getAdminBookingHistory({ status, query, limit, offset }) {
  const filters = [];
  const params = [];
  if (status) {
    filters.push('b.status = ?');
    params.push(status);
  }
  if (query) {
    filters.push(`(
      CAST(b.id AS CHAR) LIKE ? OR
      cu.first_name LIKE ? OR
      cu.last_name LIKE ? OR
      CONCAT_WS(' ', cu.first_name, cu.last_name) LIKE ? OR
      cu.email LIKE ? OR
      wu.first_name LIKE ? OR
      wu.last_name LIKE ? OR
      CONCAT_WS(' ', wu.first_name, wu.last_name) LIKE ? OR
      wu.email LIKE ? OR
      wp.salon_name LIKE ? OR
      EXISTS (
        SELECT 1 FROM booking_items search_item
        WHERE search_item.booking_id = b.id AND search_item.service_name LIKE ?
      )
    )`);
    const term = `%${query}%`;
    params.push(term, term, term, term, term, term, term, term, term, term, term);
  }

  const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
  const joins = `
    FROM bookings b
    JOIN users cu ON cu.id = b.customer_id
    JOIN worker_profiles wp ON wp.id = b.worker_profile_id
    JOIN users wu ON wu.id = wp.user_id
  `;
  const [countRows] = await getPool().query(
    `SELECT COUNT(*) AS total ${joins} ${where}`,
    params
  );
  const [rows] = await getPool().query(
    `${bookingSelect} ${where}
     ORDER BY b.created_at DESC, b.id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  return { bookings: rows, total: Number(countRows[0].total) };
}

export async function getBookingsForWorkerOnDate(workerProfileId, date) {
  const [rows] = await getPool().query(
    `${bookingSelect} WHERE b.worker_profile_id = ? AND b.scheduled_date = ? AND b.status IN ('pending', 'confirmed')`,
    [workerProfileId, date]
  );
  return rows;
}

export async function createBooking(booking) {
  const [result] = await getPool().query(
    `INSERT INTO bookings (
      customer_id,
      worker_profile_id,
      status,
      payment_status,
      service_type,
      scheduled_date,
      start_time,
      end_time,
      service_price,
      home_service_fee,
      total_amount,
      address_id,
      notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      booking.customerId,
      booking.workerProfileId,
      booking.status || 'pending',
      booking.paymentStatus || 'pending',
      booking.serviceType,
      booking.scheduledDate,
      booking.startTime,
      booking.endTime,
      booking.servicePrice,
      booking.homeServiceFee || 0.0,
      booking.totalAmount,
      booking.addressId || null,
      booking.notes || null,
    ]
  );
  return getBookingById(result.insertId);
}

export async function updateBookingStatus(bookingId, status) {
  await getPool().query(`UPDATE bookings SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [status, bookingId]);
}

export async function updateBookingPaymentStatus(bookingId, paymentStatus) {
  await getPool().query(`UPDATE bookings SET payment_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [paymentStatus, bookingId]);
}

export async function createBookingItem(item) {
  const [result] = await getPool().query(
    `INSERT INTO booking_items (booking_id, service_id, service_name, service_price, duration_minutes)
     VALUES (?, ?, ?, ?, ?)`,
    [item.bookingId, item.serviceId, item.serviceName, item.servicePrice, item.durationMinutes]
  );
  return result.insertId;
}

export async function getBookingItems(bookingId) {
  const [rows] = await getPool().query(`SELECT * FROM booking_items WHERE booking_id = ?`, [bookingId]);
  return rows;
}

export async function getCustomerBookingSummary(customerId) {
  const [statusRows] = await getPool().query(
    `SELECT status, COUNT(*) AS count FROM bookings WHERE customer_id = ? GROUP BY status`,
    [customerId]
  );

  const summary = {
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
    rejected: 0,
  };

  for (const row of statusRows) {
    summary[row.status] = Number(row.count);
  }

  const [paymentRows] = await getPool().query(
    `SELECT
       SUM(CASE WHEN payment_status = 'paid' THEN total_amount ELSE 0 END) AS total_spent,
       SUM(CASE WHEN payment_status != 'paid' AND status NOT IN ('cancelled', 'rejected') THEN 1 ELSE 0 END) AS unpaid_count
     FROM bookings
     WHERE customer_id = ?`,
    [customerId]
  );

  return {
    statusCounts: summary,
    paymentSummary: {
      unpaidCount: Number(paymentRows[0].unpaid_count || 0),
      totalSpent: Number(paymentRows[0].total_spent || 0),
    },
  };
}

export async function getUpcomingBookingsForCustomer(customerId, startDate, endDate, limit = 10) {
  const [rows] = await getPool().query(
    `${bookingSelect}
     WHERE b.customer_id = ?
       AND b.scheduled_date BETWEEN ? AND ?
       AND b.status IN ('pending', 'confirmed')
     ORDER BY b.scheduled_date, b.start_time
     LIMIT ?`,
    [customerId, startDate, endDate, limit]
  );
  return rows;
}

export async function getRecentBookingsByCustomer(customerId, limit = 10) {
  const [rows] = await getPool().query(
    `${bookingSelect}
     WHERE b.customer_id = ?
     ORDER BY b.scheduled_date DESC, b.start_time DESC
     LIMIT ?`,
    [customerId, limit]
  );
  return rows;
}

export async function getWorkerBookingSummary(workerProfileId) {
  const [statusRows] = await getPool().query(
    `SELECT status, COUNT(*) AS count FROM bookings WHERE worker_profile_id = ? GROUP BY status`,
    [workerProfileId]
  );

  const statusCounts = {
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
    rejected: 0,
  };

  for (const row of statusRows) {
    statusCounts[row.status] = Number(row.count);
  }

  const [paymentRows] = await getPool().query(
    `SELECT
       SUM(CASE WHEN payment_status = 'paid' THEN total_amount ELSE 0 END) AS revenue,
       SUM(CASE WHEN payment_status != 'paid' AND status NOT IN ('cancelled', 'rejected') THEN 1 ELSE 0 END) AS unpaid_count
     FROM bookings
     WHERE worker_profile_id = ?`,
    [workerProfileId]
  );

  return {
    statusCounts,
    revenue: Number(paymentRows[0].revenue || 0),
    unpaidCount: Number(paymentRows[0].unpaid_count || 0),
  };
}

export async function getPendingBookingRequestsForWorker(workerProfileId, limit = 10) {
  const [rows] = await getPool().query(
    `${bookingSelect}
     WHERE b.worker_profile_id = ?
       AND b.status = 'pending'
     ORDER BY b.scheduled_date, b.start_time
     LIMIT ?`,
    [workerProfileId, limit]
  );
  return rows;
}

export async function getUpcomingBookingsForWorker(workerProfileId, startDate, endDate, limit = 10) {
  const [rows] = await getPool().query(
    `${bookingSelect}
     WHERE b.worker_profile_id = ?
       AND b.scheduled_date BETWEEN ? AND ?
       AND b.status IN ('pending', 'confirmed')
     ORDER BY b.scheduled_date, b.start_time
     LIMIT ?`,
    [workerProfileId, startDate, endDate, limit]
  );
  return rows;
}

export async function getRecentBookingsByWorker(workerProfileId, limit = 10) {
  const [rows] = await getPool().query(
    `${bookingSelect}
     WHERE b.worker_profile_id = ?
     ORDER BY b.scheduled_date DESC, b.start_time DESC
     LIMIT ?`,
    [workerProfileId, limit]
  );
  return rows;
}

export async function getAdminOverview() {
  const [userRows] = await getPool().query(
    `SELECT
       SUM(role = 'customer') AS customers,
       SUM(role = 'worker') AS workers,
       SUM(role = 'admin') AS admins
     FROM users`
  );

  const [bookingRows] = await getPool().query(
    `SELECT
       COUNT(*) AS total_bookings,
       SUM(CASE WHEN payment_status = 'paid' THEN total_amount ELSE 0 END) AS total_revenue
     FROM bookings`
  );

  return {
    users: {
      customers: Number(userRows[0].customers || 0),
      workers: Number(userRows[0].workers || 0),
      admins: Number(userRows[0].admins || 0),
    },
    bookings: {
      total: Number(bookingRows[0].total_bookings || 0),
      totalRevenue: Number(bookingRows[0].total_revenue || 0),
    },
  };
}
