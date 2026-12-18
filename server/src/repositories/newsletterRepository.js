import { getPool } from '../config/database.js';

export async function findSubscriberByEmail(email) {
  const [rows] = await getPool().query(
    `SELECT id, email, source, status, created_at
     FROM newsletter_subscribers
     WHERE email = ?
     LIMIT 1`,
    [email]
  );
  return rows[0] || null;
}

export async function upsertSubscriber({ email, source }) {
  const [result] = await getPool().execute(
    `INSERT INTO newsletter_subscribers (email, source)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE source = ?, status = 'subscribed'`,
    [email, source, source]
  );
  return result.insertId;
}
