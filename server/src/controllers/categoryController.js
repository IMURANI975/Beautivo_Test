import { listCategories, getCategory } from '../services/categoryService.js';

export async function getCategories(req, res) {
  const categories = await listCategories();
  res.json({ success: true, data: categories });
}

export async function getCategoryById(req, res) {
  const category = await getCategory(req.params.id);
  res.json({ success: true, data: category });
}
