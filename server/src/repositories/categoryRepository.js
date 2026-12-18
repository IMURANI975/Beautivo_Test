import { getPool } from '../config/database.js';

export async function getAllCategories() {
  const [rows] = await getPool().query(
    `SELECT id, name, slug, description FROM categories ORDER BY name ASC`
  );
  return rows;
}

export async function getCategoryById(id) {
  const [rows] = await getPool().query(
    `SELECT id, name, slug, description FROM categories WHERE id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}
