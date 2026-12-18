import { getPool } from '../config/database.js';

export async function getUserByEmail(email) {
  const [rows] = await getPool().query(
    `SELECT id, first_name, last_name, email, password_hash, role, status, is_verified
     FROM users WHERE email = ? LIMIT 1`,
    [email]
  );
  return rows[0] || null;
}

export async function getUserById(id) {
  const [rows] = await getPool().query(
    `SELECT id, first_name, last_name, email, role, status, is_verified
     FROM users WHERE id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

export async function createUser({ firstName, lastName, email, passwordHash, role, emailVerified = true }) {
  const [result] = await getPool().query(
    `INSERT INTO users (first_name, last_name, email, password_hash, role, is_verified)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [firstName, lastName, email, passwordHash, role, emailVerified ? 1 : 0]
  );

  return {
    id: result.insertId,
    first_name: firstName,
    last_name: lastName,
    email,
    role,
    is_verified: emailVerified ? 1 : 0,
  };
}
