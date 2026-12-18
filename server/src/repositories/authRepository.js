import bcrypt from 'bcrypt';
import { getPool } from '../config/database.js';

const REFRESH_TOKEN_HASH_ROUNDS = 12;

export async function addRefreshToken({ userId, tokenId, token, ip, userAgent, expiresAt }) {
  const tokenHash = await bcrypt.hash(token, REFRESH_TOKEN_HASH_ROUNDS);

  const [result] = await getPool().query(
    `INSERT INTO refresh_tokens (user_id, token_id, token_hash, user_agent, ip_address, expires_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, tokenId, tokenHash, userAgent || null, ip || null, expiresAt]
  );

  return { id: result.insertId, userId, tokenId, expiresAt };
}

export async function getRefreshTokenByTokenId(tokenId) {
  const [rows] = await getPool().query(
    `SELECT id, user_id, token_id, token_hash, revoked_at, expires_at
     FROM refresh_tokens
     WHERE token_id = ?`,
    [tokenId]
  );

  if (rows.length === 0) {
    return null;
  }

  const record = rows[0];
  if (record.revoked_at || new Date(record.expires_at) < new Date()) {
    return null;
  }

  return record;
}

export async function revokeRefreshToken(id) {
  await getPool().query(
    `UPDATE refresh_tokens SET revoked_at = CURRENT_TIMESTAMP WHERE id = ?`,
    [id]
  );
}
