import { getPool } from '../config/database.js';

export async function createAddress({ userId, type, addressLine1, addressLine2, city, state, postalCode, country, latitude, longitude }) {
  const [result] = await getPool().query(
    `INSERT INTO addresses (user_id, type, address_line1, address_line2, city, state, postal_code, country, latitude, longitude)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, type, addressLine1, addressLine2 || null, city, state || null, postalCode || '', country, latitude || null, longitude || null]
  );
  return getAddressById(result.insertId);
}

export async function getAddressById(id) {
  const [rows] = await getPool().query(`SELECT * FROM addresses WHERE id = ? LIMIT 1`, [id]);
  return rows[0] || null;
}

export async function getAddressesForUser(userId) {
  const [rows] = await getPool().query(`SELECT * FROM addresses WHERE user_id = ? ORDER BY created_at DESC`, [userId]);
  return rows;
}

export async function deleteAddress(id) {
  await getPool().query(`DELETE FROM addresses WHERE id = ?`, [id]);
}
