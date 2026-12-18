import { getPool } from '../config/database.js';

async function attachPhotoUrls(reviews) {
  if (!reviews.length) return reviews;
  const reviewIds = reviews.map((review) => review.id);
  const [photos] = await getPool().query(
    `SELECT id, review_id, mime_type FROM review_photos WHERE review_id IN (?) ORDER BY id`,
    [reviewIds]
  );
  const photosByReviewId = new Map();
  for (const photo of photos) {
    if (!photosByReviewId.has(photo.review_id)) photosByReviewId.set(photo.review_id, []);
    photosByReviewId.get(photo.review_id).push({
      id: photo.id,
      mime_type: photo.mime_type,
      url: `/reviews/photos/${photo.id}`,
    });
  }
  return reviews.map((review) => ({
    ...review,
    photos: photosByReviewId.get(review.id) || [],
  }));
}

export async function createReview({ bookingId, customerId, workerProfileId, rating, comment, photos = [] }) {
  const connection = await getPool().getConnection();
  let reviewId;
  let transactionStarted = false;
  try {
    await connection.beginTransaction();
    transactionStarted = true;
    const [result] = await connection.query(
      `INSERT INTO reviews (booking_id, customer_id, worker_profile_id, rating, comment)
       VALUES (?, ?, ?, ?, ?)`,
      [bookingId, customerId, workerProfileId, rating, comment || null]
    );
    reviewId = result.insertId;
    for (const photo of photos) {
      await connection.query(
        `INSERT INTO review_photos (review_id, mime_type, image_data) VALUES (?, ?, ?)`,
        [reviewId, photo.mimetype, photo.buffer]
      );
    }
    await connection.commit();
    transactionStarted = false;
  } catch (error) {
    if (transactionStarted) await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  return getReviewById(reviewId);
}

export async function getReviewByBookingId(bookingId) {
  const [rows] = await getPool().query(`SELECT * FROM reviews WHERE booking_id = ? LIMIT 1`, [bookingId]);
  return rows[0] || null;
}

export async function getReviewById(id) {
  const [rows] = await getPool().query(`SELECT * FROM reviews WHERE id = ? LIMIT 1`, [id]);
  if (!rows[0]) return null;
  const reviews = await attachPhotoUrls(rows);
  return reviews[0];
}

export async function getReviewsByWorker(workerProfileId) {
  const [rows] = await getPool().query(
    `SELECT r.*, u.first_name, u.last_name
     FROM reviews r
     JOIN users u ON u.id = r.customer_id
     WHERE r.worker_profile_id = ?
     ORDER BY r.created_at DESC`,
    [workerProfileId]
  );
  return attachPhotoUrls(rows);
}

export async function getReviewsByCustomer(customerId) {
  const [rows] = await getPool().query(
    `SELECT r.id, r.worker_profile_id, r.rating, r.comment, r.created_at,
       b.public_reference AS booking_public_reference,
       w.salon_name, w.profile_photo_url
     FROM reviews r
     JOIN bookings b ON b.id = r.booking_id
     JOIN worker_profiles w ON w.id = r.worker_profile_id
     WHERE r.customer_id = ?
     ORDER BY r.created_at DESC`,
    [customerId]
  );
  return attachPhotoUrls(rows);
}

export async function getReviewPhotoById(photoId) {
  const [rows] = await getPool().query(
    `SELECT id, mime_type, image_data FROM review_photos WHERE id = ? LIMIT 1`,
    [photoId]
  );
  return rows[0] || null;
}

export async function getWorkerReviewSummary(workerProfileId) {
  const [rows] = await getPool().query(
    `SELECT COUNT(*) AS total_reviews, AVG(rating) AS average_rating
     FROM reviews
     WHERE worker_profile_id = ?`,
    [workerProfileId]
  );
  return {
    totalReviews: Number(rows[0].total_reviews || 0),
    averageRating: rows[0].average_rating ? Number(Number(rows[0].average_rating).toFixed(1)) : 0,
  };
}
