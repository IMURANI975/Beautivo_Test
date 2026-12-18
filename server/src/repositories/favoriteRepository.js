import { getPool } from '../config/database.js';

export async function getFavoriteWorkerIds(customerId) {
  const [rows] = await getPool().query(
    `SELECT worker_profile_id
     FROM favorites
     WHERE customer_id = ?
     ORDER BY created_at DESC`,
    [customerId]
  );
  return rows.map((row) => row.worker_profile_id);
}

export async function getCustomerFavorites(customerId) {
  const [rows] = await getPool().query(
    `SELECT wp.id, wp.salon_name, wp.profile_photo_url, wp.bio,
       wp.location_city, wp.location_state, wp.location_country,
       u.first_name, u.last_name,
       rating.average_rating, rating.review_count
     FROM favorites f
     JOIN worker_profiles wp ON wp.id = f.worker_profile_id
     JOIN users u ON u.id = wp.user_id AND u.role = 'worker' AND u.status = 'active'
     LEFT JOIN (
       SELECT worker_profile_id, ROUND(AVG(rating), 1) AS average_rating, COUNT(*) AS review_count
       FROM reviews
       GROUP BY worker_profile_id
     ) rating ON rating.worker_profile_id = wp.id
     WHERE f.customer_id = ?
     ORDER BY f.created_at DESC`,
    [customerId]
  );
  return rows.map((worker) => ({
    ...worker,
    average_rating: worker.average_rating == null ? 0 : Number(worker.average_rating),
    review_count: Number(worker.review_count || 0),
  }));
}

export async function addFavorite(customerId, workerProfileId) {
  await getPool().query(
    `INSERT IGNORE INTO favorites (customer_id, worker_profile_id) VALUES (?, ?)`,
    [customerId, workerProfileId]
  );
}

export async function removeFavorite(customerId, workerProfileId) {
  const [result] = await getPool().query(
    `DELETE FROM favorites WHERE customer_id = ? AND worker_profile_id = ?`,
    [customerId, workerProfileId]
  );
  return result.affectedRows > 0;
}
