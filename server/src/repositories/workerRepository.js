import { getPool } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export async function getWorkerProfileByUserId(userId) {
  const [rows] = await getPool().query(
    `SELECT * FROM worker_profiles WHERE user_id = ? LIMIT 1`,
    [userId]
  );
  return rows[0] || null;
}

export async function getWorkerProfileById(id) {
  const [rows] = await getPool().query(
    `SELECT * FROM worker_profiles WHERE id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

export async function searchWorkerProfiles(filters) {
  const {
    categoryId,
    serviceId,
    city,
    state,
    allowsHomeService,
    queryText,
    page = 1,
    limit = 20,
  } = filters;

  const params = [];
  let query = `
    SELECT
      wp.id,
      wp.user_id,
      wp.public_reference,
      wp.approval_status,
      wp.is_verified,
      u.first_name,
      u.last_name,
      wp.bio,
      wp.salon_name,
      wp.location_city,
      wp.location_state,
      wp.location_country,
      wp.profile_photo_url,
      wp.allows_home_service,
      wp.home_service_fee,
      MIN(ws.price) AS min_price,
      MAX(ws.price) AS max_price,
      GROUP_CONCAT(DISTINCT s.name SEPARATOR ', ') AS service_names,
      (SELECT ROUND(AVG(r.rating), 1) FROM reviews r WHERE r.worker_profile_id = wp.id) AS average_rating,
      (SELECT COUNT(*) FROM reviews r WHERE r.worker_profile_id = wp.id) AS review_count
    FROM worker_profiles wp
    JOIN users u ON u.id = wp.user_id AND u.role = 'worker' AND u.status = 'active'
    LEFT JOIN worker_services ws ON ws.worker_profile_id = wp.id AND ws.is_active = 1
    LEFT JOIN services s ON s.id = ws.service_id
    WHERE wp.approval_status = 'APPROVED'
      AND u.status = 'active'`;

  if (categoryId) {
    query += ` AND s.category_id = ?`;
    params.push(categoryId);
  }
  if (serviceId) {
    query += ` AND ws.service_id = ?`;
    params.push(serviceId);
  }
  if (allowsHomeService != null) {
    query += ` AND wp.allows_home_service = ?`;
    params.push(allowsHomeService ? 1 : 0);
  }
  if (city) {
    query += ` AND wp.location_city LIKE ?`;
    params.push(`%${city}%`);
  }
  if (state) {
    query += ` AND wp.location_state LIKE ?`;
    params.push(`%${state}%`);
  }
  if (queryText) {
    const term = `%${queryText}%`;
    query += ` AND (
      wp.salon_name LIKE ? OR
      wp.bio LIKE ? OR
      u.first_name LIKE ? OR
      u.last_name LIKE ? OR
      s.name LIKE ?
    )`;
    params.push(term, term, term, term, term);
  }

  query += `
    GROUP BY
      wp.id,
      wp.user_id,
      wp.public_reference,
      wp.approval_status,
      wp.is_verified,
      u.first_name,
      u.last_name,
      wp.bio,
      wp.salon_name,
      wp.location_city,
      wp.location_state,
      wp.location_country,
      wp.profile_photo_url,
      wp.allows_home_service,
      wp.home_service_fee
    ORDER BY wp.created_at DESC
    LIMIT ? OFFSET ?`;

  params.push(limit, (page - 1) * limit);

  const [rows] = await getPool().query(query, params);
  return rows;
}

export async function getWorkingHoursByWorkerProfileId(workerProfileId) {
  const [rows] = await getPool().query(
    `SELECT day_of_week, start_time, end_time
     FROM worker_working_hours
     WHERE worker_profile_id = ?
     ORDER BY day_of_week, start_time`,
    [workerProfileId]
  );
  return rows;
}

export async function getPublicWorkerProfileById(id) {
  const [rows] = await getPool().query(
    `
      SELECT
        wp.id,
        wp.public_reference,
        wp.approval_status,
        u.first_name,
        u.last_name,
        wp.bio,
        wp.salon_name,
        wp.location_city,
        wp.location_state,
        wp.location_country,
        wp.profile_photo_url,
        wp.allows_home_service,
        wp.home_service_fee,
        wp.is_verified,
        (SELECT ROUND(AVG(r.rating), 1) FROM reviews r WHERE r.worker_profile_id = wp.id) AS average_rating,
        (SELECT COUNT(*) FROM reviews r WHERE r.worker_profile_id = wp.id) AS review_count,
        u.status AS user_status
      FROM worker_profiles wp
      JOIN users u ON u.id = wp.user_id AND u.role = 'worker' AND u.status = 'active'
      WHERE (wp.id = ? OR wp.public_reference = ?)
        AND wp.approval_status = 'APPROVED'
      LIMIT 1`,
    [id, id]
  );
  return rows[0] || null;
}

export async function createWorkerProfile(profile) {
  const [result] = await getPool().query(
    `INSERT INTO worker_profiles (
      user_id,
      bio,
      salon_name,
      location_address,
      location_city,
      location_state,
      location_country,
      latitude,
      longitude,
      approval_status,
      public_reference,
      allows_home_service,
      home_service_fee
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?, ?, ?)`,
    [
      profile.userId,
      profile.bio || null,
      profile.salonName || null,
      profile.locationAddress || null,
      profile.locationCity || null,
      profile.locationState || null,
      profile.locationCountry || null,
      profile.latitude || null,
      profile.longitude || null,
      uuidv4(),
      profile.allowsHomeService ? 1 : 0,
      profile.homeServiceFee || 0.0,
    ]
  );

  return getWorkerProfileById(result.insertId);
}

export async function updateWorkerProfile(userId, updates) {
  const fields = [];
  const values = [];

  const updatable = {
    bio: updates.bio,
    salon_name: updates.salonName,
    location_address: updates.locationAddress,
    location_city: updates.locationCity,
    location_state: updates.locationState,
    location_country: updates.locationCountry,
    latitude: updates.latitude,
    longitude: updates.longitude,
    allows_home_service: updates.allowsHomeService != null ? (updates.allowsHomeService ? 1 : 0) : undefined,
    home_service_fee: updates.homeServiceFee,
  };

  for (const [key, value] of Object.entries(updatable)) {
    if (value !== undefined) {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  }

  if (fields.length === 0) {
    return getWorkerProfileByUserId(userId);
  }

  values.push(userId);
  await getPool().query(
    `UPDATE worker_profiles SET ${fields.join(', ')} WHERE user_id = ?`,
    values
  );

  return getWorkerProfileByUserId(userId);
}
