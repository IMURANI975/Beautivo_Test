import { Router } from 'express';
import { getCategories, getCategoryById } from '../controllers/categoryController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/', asyncHandler(getCategories));
router.get('/:id', asyncHandler(getCategoryById));

export default router;
