import { getPool } from '../config/database.js';

export async function listAdminUsers({ query, role, status, limit, offset }) {
  const filters = [];
  const params = [];

  if (role) {
    filters.push('u.role = ?');
    params.push(role);
  }
  if (status) {
    filters.push('u.status = ?');
    params.push(status);
  }
  if (query) {
    filters.push(`(
      u.first_name LIKE ? OR
      u.last_name LIKE ? OR
      CONCAT_WS(' ', u.first_name, u.last_name) LIKE ? OR
      u.email LIKE ? OR
      wp.salon_name LIKE ?
    )`);
    const term = `%${query}%`;
    params.push(term, term, term, term, term);
  }

  const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
  const [countRows] = await getPool().query(
    `SELECT COUNT(DISTINCT u.id) AS total
     FROM users u
     LEFT JOIN worker_profiles wp ON wp.user_id = u.id
     ${where}`,
    params
  );
  const [rows] = await getPool().query(
    `SELECT
       u.id,
       u.first_name,
       u.last_name,
       u.email,
       u.role,
       u.status,
       u.created_at,
       wp.salon_name,
       wp.location_city,
       wp.approval_status,
       wp.approved_at,
       wp.approved_by,
       wp.is_verified,
       wp.public_reference
     FROM users u
     LEFT JOIN worker_profiles wp ON wp.user_id = u.id
     ${where}
     ORDER BY u.created_at DESC, u.id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  return { users: rows, total: Number(countRows[0].total) };
}

export async function updateManagedUserStatus(userId, status) {
  const [result] = await getPool().query(
    `UPDATE users SET status = ? WHERE id = ? AND role <> 'admin'`,
    [status, userId]
  );
  if (result.affectedRows === 0) return null;

  const [rows] = await getPool().query(
    `SELECT id, first_name, last_name, email, role, status, created_at
     FROM users WHERE id = ? LIMIT 1`,
    [userId]
  );
  return rows[0] || null;
}

export async function listWorkerApprovals({ status, limit, offset }) {
  const filters = ["u.role = 'worker'", 'wp.id IS NOT NULL'];
  const params = [];
  if (status) {
    filters.push('wp.approval_status = ?');
    params.push(status);
  }
  const where = `WHERE ${filters.join(' AND ')}`;
  const [countRows] = await getPool().query(
    `SELECT COUNT(*) AS total
     FROM users u
     JOIN worker_profiles wp ON wp.user_id = u.id
     ${where}`,
    params
  );
  const [rows] = await getPool().query(
    `SELECT u.id AS user_id,
       u.first_name,
       u.last_name,
       u.email,
       u.status AS account_status,
       u.created_at,
       wp.id AS worker_profile_id,
       wp.public_reference,
       wp.salon_name,
       wp.location_city,
       wp.approval_status,
       wp.approved_at,
       wp.approved_by,
       wp.is_verified
     FROM users u
     JOIN worker_profiles wp ON wp.user_id = u.id
     ${where}
     ORDER BY u.created_at DESC, u.id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  return { workers: rows, total: Number(countRows[0].total) };
}

export async function setWorkerApproval(workerProfileId, status, adminId) {
  const [result] = await getPool().query(
    `UPDATE worker_profiles
     SET approval_status = ?,
         is_verified = ?,
         approved_by = ?,
         approved_at = CASE WHEN ? = 'APPROVED' THEN CURRENT_TIMESTAMP ELSE NULL END
     WHERE id = ?`,
    [status, status === 'APPROVED' ? 1 : 0, status === 'APPROVED' ? adminId : null, status, workerProfileId]
  );
  if (result.affectedRows === 0) return null;
  const [rows] = await getPool().query(
    `SELECT wp.id AS worker_profile_id,
       wp.public_reference,
       wp.approval_status,
       wp.approved_at,
       wp.approved_by,
       wp.is_verified,
       u.first_name,
       u.last_name,
       u.email
     FROM worker_profiles wp
     JOIN users u ON u.id = wp.user_id
     WHERE wp.id = ? LIMIT 1`,
    [workerProfileId]
  );
  return rows[0] || null;
}
