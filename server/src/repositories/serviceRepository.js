import { getPool } from '../config/database.js';

export async function getAllServices(categoryId) {
  const params = [];
  let query = `SELECT s.id, s.category_id, c.name as category_name, s.name, s.description, s.base_duration_minutes
    FROM services s
    JOIN categories c ON c.id = s.category_id`;

  if (categoryId) {
    query += ` WHERE s.category_id = ?`;
    params.push(categoryId);
  }

  query += ` ORDER BY c.name, s.name`;

  const [rows] = await getPool().query(query, params);
  return rows;
}

export async function getServiceById(id) {
  const [rows] = await getPool().query(
    `SELECT s.id, s.category_id, c.name as category_name, s.name, s.description, s.base_duration_minutes
     FROM services s
     JOIN categories c ON c.id = s.category_id
     WHERE s.id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

export async function getWorkerServiceById(id) {
  const [rows] = await getPool().query(
    `SELECT ws.id, ws.worker_profile_id, ws.service_id, ws.price, ws.duration_minutes, ws.is_active,
            s.name as service_name, s.description as service_description, s.category_id,
            c.name as category_name
     FROM worker_services ws
     JOIN services s ON s.id = ws.service_id
     JOIN categories c ON c.id = s.category_id
     WHERE ws.id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

export async function getWorkerServices(workerProfileId) {
  const [rows] = await getPool().query(
    `SELECT ws.id, ws.worker_profile_id, ws.service_id, ws.price, ws.duration_minutes, ws.is_active,
            s.name as service_name, s.description as service_description, c.id as category_id, c.name as category_name
     FROM worker_services ws
     JOIN services s ON s.id = ws.service_id
     JOIN categories c ON c.id = s.category_id
     WHERE ws.worker_profile_id = ?
     ORDER BY c.name, s.name`,
    [workerProfileId]
  );
  return rows;
}

export async function createWorkerService(workerProfileId, serviceId, price, durationMinutes) {
  const [result] = await getPool().query(
    `INSERT INTO worker_services (worker_profile_id, service_id, price, duration_minutes, is_active)
     VALUES (?, ?, ?, ?, 1)`,
    [workerProfileId, serviceId, price, durationMinutes]
  );
  return getWorkerServiceById(result.insertId);
}

export async function updateWorkerService(id, updates) {
  const fields = [];
  const values = [];
  if (updates.price != null) {
    fields.push('price = ?');
    values.push(updates.price);
  }
  if (updates.durationMinutes != null) {
    fields.push('duration_minutes = ?');
    values.push(updates.durationMinutes);
  }
  if (updates.isActive != null) {
    fields.push('is_active = ?');
    values.push(updates.isActive ? 1 : 0);
  }

  if (fields.length === 0) {
    return getWorkerServiceById(id);
  }

  values.push(id);
  await getPool().query(
    `UPDATE worker_services SET ${fields.join(', ')} WHERE id = ?`,
    values
  );

  return getWorkerServiceById(id);
}

export async function deleteWorkerService(id) {
  await getPool().query(`DELETE FROM worker_services WHERE id = ?`, [id]);
}

export async function getWorkerServiceByWorkerAndService(workerProfileId, serviceId) {
  const [rows] = await getPool().query(
    `SELECT * FROM worker_services WHERE worker_profile_id = ? AND service_id = ? LIMIT 1`,
    [workerProfileId, serviceId]
  );
  return rows[0] || null;
}
