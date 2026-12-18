import { getPool } from '../config/database.js';

export async function getWorkingHours(workerProfileId) {
  const [rows] = await getPool().query(
    `SELECT id, worker_profile_id, day_of_week, start_time, end_time
     FROM worker_working_hours
     WHERE worker_profile_id = ?
     ORDER BY day_of_week, start_time`,
    [workerProfileId]
  );
  return rows;
}

export async function createWorkingHour(workerProfileId, dayOfWeek, startTime, endTime) {
  const [result] = await getPool().query(
    `INSERT INTO worker_working_hours (worker_profile_id, day_of_week, start_time, end_time)
     VALUES (?, ?, ?, ?)`,
    [workerProfileId, dayOfWeek, startTime, endTime]
  );
  return getWorkingHourById(result.insertId);
}

export async function getWorkingHourById(id) {
  const [rows] = await getPool().query(
    `SELECT id, worker_profile_id, day_of_week, start_time, end_time
     FROM worker_working_hours
     WHERE id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

export async function updateWorkingHour(id, updates) {
  const fields = [];
  const values = [];

  if (updates.dayOfWeek != null) {
    fields.push('day_of_week = ?');
    values.push(updates.dayOfWeek);
  }
  if (updates.startTime != null) {
    fields.push('start_time = ?');
    values.push(updates.startTime);
  }
  if (updates.endTime != null) {
    fields.push('end_time = ?');
    values.push(updates.endTime);
  }

  if (fields.length === 0) {
    return getWorkingHourById(id);
  }

  values.push(id);
  await getPool().query(
    `UPDATE worker_working_hours SET ${fields.join(', ')} WHERE id = ?`,
    values
  );
  return getWorkingHourById(id);
}

export async function deleteWorkingHour(id) {
  await getPool().query(`DELETE FROM worker_working_hours WHERE id = ?`, [id]);
}

export async function getBreaks(workerProfileId) {
  const [rows] = await getPool().query(
    `SELECT id, worker_profile_id, day_of_week, start_time, end_time, description
     FROM worker_breaks
     WHERE worker_profile_id = ?
     ORDER BY day_of_week, start_time`,
    [workerProfileId]
  );
  return rows;
}

export async function createBreak(workerProfileId, dayOfWeek, startTime, endTime, description) {
  const [result] = await getPool().query(
    `INSERT INTO worker_breaks (worker_profile_id, day_of_week, start_time, end_time, description)
     VALUES (?, ?, ?, ?, ?)`,
    [workerProfileId, dayOfWeek, startTime, endTime, description || null]
  );
  return getBreakById(result.insertId);
}

export async function getBreakById(id) {
  const [rows] = await getPool().query(
    `SELECT id, worker_profile_id, day_of_week, start_time, end_time, description
     FROM worker_breaks
     WHERE id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

export async function updateBreak(id, updates) {
  const fields = [];
  const values = [];

  if (updates.dayOfWeek != null) {
    fields.push('day_of_week = ?');
    values.push(updates.dayOfWeek);
  }
  if (updates.startTime != null) {
    fields.push('start_time = ?');
    values.push(updates.startTime);
  }
  if (updates.endTime != null) {
    fields.push('end_time = ?');
    values.push(updates.endTime);
  }
  if (updates.description != null) {
    fields.push('description = ?');
    values.push(updates.description);
  }

  if (fields.length === 0) {
    return getBreakById(id);
  }

  values.push(id);
  await getPool().query(
    `UPDATE worker_breaks SET ${fields.join(', ')} WHERE id = ?`,
    values
  );
  return getBreakById(id);
}

export async function deleteBreak(id) {
  await getPool().query(`DELETE FROM worker_breaks WHERE id = ?`, [id]);
}

export async function getTimeOff(workerProfileId) {
  const [rows] = await getPool().query(
    `SELECT id, worker_profile_id, start_date, end_date, reason
     FROM worker_time_off
     WHERE worker_profile_id = ?
     ORDER BY start_date`,
    [workerProfileId]
  );
  return rows;
}

export async function createTimeOff(workerProfileId, startDate, endDate, reason) {
  const [result] = await getPool().query(
    `INSERT INTO worker_time_off (worker_profile_id, start_date, end_date, reason)
     VALUES (?, ?, ?, ?)`,
    [workerProfileId, startDate, endDate, reason || null]
  );
  return getTimeOffById(result.insertId);
}

export async function getTimeOffById(id) {
  const [rows] = await getPool().query(
    `SELECT id, worker_profile_id, start_date, end_date, reason
     FROM worker_time_off
     WHERE id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

export async function updateTimeOff(id, updates) {
  const fields = [];
  const values = [];

  if (updates.startDate != null) {
    fields.push('start_date = ?');
    values.push(updates.startDate);
  }
  if (updates.endDate != null) {
    fields.push('end_date = ?');
    values.push(updates.endDate);
  }
  if (updates.reason != null) {
    fields.push('reason = ?');
    values.push(updates.reason);
  }

  if (fields.length === 0) {
    return getTimeOffById(id);
  }

  values.push(id);
  await getPool().query(`UPDATE worker_time_off SET ${fields.join(', ')} WHERE id = ?`, values);
  return getTimeOffById(id);
}

export async function deleteTimeOff(id) {
  await getPool().query(`DELETE FROM worker_time_off WHERE id = ?`, [id]);
}
