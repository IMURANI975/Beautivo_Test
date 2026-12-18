import { getPool } from '../config/database.js';

export async function saveEmailVerification({ userId, otpHash, expiresAt }) {
  await getPool().query(
    `INSERT INTO email_verifications (user_id, otp_hash, attempts, expires_at, last_sent_at)
     VALUES (?, ?, 0, ?, CURRENT_TIMESTAMP)
     ON DUPLICATE KEY UPDATE
       otp_hash = VALUES(otp_hash),
       attempts = 0,
       expires_at = VALUES(expires_at),
       last_sent_at = CURRENT_TIMESTAMP`,
    [userId, otpHash, expiresAt]
  );
}

export async function deleteEmailVerification(userId) {
  await getPool().query('DELETE FROM email_verifications WHERE user_id = ?', [userId]);
}

export async function reserveEmailVerification({ userId, otpHash, expiresAt, cooldownMs }) {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.query(
      `SELECT last_sent_at FROM email_verifications WHERE user_id = ? FOR UPDATE`,
      [userId]
    );
    const lastSentAt = rows[0] ? new Date(rows[0].last_sent_at).getTime() : null;
    if (lastSentAt !== null && Date.now() - lastSentAt < cooldownMs) {
      await connection.commit();
      return false;
    }

    await connection.query(
      `INSERT INTO email_verifications (user_id, otp_hash, attempts, expires_at, last_sent_at)
       VALUES (?, ?, 0, ?, CURRENT_TIMESTAMP)
       ON DUPLICATE KEY UPDATE
         otp_hash = VALUES(otp_hash),
         attempts = 0,
         expires_at = VALUES(expires_at),
         last_sent_at = CURRENT_TIMESTAMP`,
      [userId, otpHash, expiresAt]
    );
    await connection.commit();
    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function withLockedEmailVerification(userId, callback) {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.query(
      `SELECT otp_hash, attempts, expires_at
       FROM email_verifications
       WHERE user_id = ?
       FOR UPDATE`,
      [userId]
    );
    const result = await callback(connection, rows[0] || null);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
