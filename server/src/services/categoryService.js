import { getAllCategories, getCategoryById } from '../repositories/categoryRepository.js';
import { NotFoundError } from '../utils/errors.js';

export async function listCategories() {
  return getAllCategories();
}

export async function getCategory(id) {
  const category = await getCategoryById(id);
  if (!category) {
    throw new NotFoundError('Category not found');
  }
  return category;
}
