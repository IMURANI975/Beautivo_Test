import { getPool } from '../config/database.js';

export async function getWorkerLocation(workerProfileId) {
  const [rows] = await getPool().query(
    'SELECT * FROM worker_locations WHERE worker_profile_id = ? LIMIT 1',
    [workerProfileId]
  );
  return rows[0] || null;
}

export async function createWorkerLocation(workerProfileId, location) {
  const [result] = await getPool().query(
    `INSERT INTO worker_locations (
      worker_profile_id, latitude, longitude, address, service_area,
      google_place_id, location_type, is_public
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      workerProfileId,
      location.latitude,
      location.longitude,
      location.address,
      location.serviceArea,
      location.googlePlaceId,
      location.locationType,
      location.isPublic ? 1 : 0,
    ]
  );
  return result.insertId;
}

export async function updateWorkerLocation(workerProfileId, location) {
  await getPool().query(
    `UPDATE worker_locations
     SET latitude = ?, longitude = ?, address = ?, service_area = ?,
         google_place_id = ?, location_type = ?, is_public = ?
     WHERE worker_profile_id = ?`,
    [
      location.latitude,
      location.longitude,
      location.address,
      location.serviceArea,
      location.googlePlaceId,
      location.locationType,
      location.isPublic ? 1 : 0,
      workerProfileId,
    ]
  );
  return getWorkerLocation(workerProfileId);
}

export async function deleteWorkerLocation(workerProfileId) {
  const [result] = await getPool().query(
    'DELETE FROM worker_locations WHERE worker_profile_id = ?',
    [workerProfileId]
  );
  return result.affectedRows > 0;
}

export async function getPublicWorkerLocation(workerProfileId) {
  const [rows] = await getPool().query(
    `SELECT
       wl.location_type, wl.address, wl.service_area, wl.latitude, wl.longitude,
       wl.created_at, wl.updated_at
     FROM worker_locations wl
     JOIN worker_profiles wp ON wp.id = wl.worker_profile_id
     JOIN users u ON u.id = wp.user_id
     WHERE wp.id = ? AND wl.is_public = 1
       AND u.role = 'worker' AND u.status = 'active'
     LIMIT 1`,
    [workerProfileId]
  );
  return rows[0] || null;
}
