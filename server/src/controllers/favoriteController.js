import {
  deleteFavorite,
  listCustomerFavoriteIds,
  listCustomerFavorites,
  saveFavorite,
} from '../services/favoriteService.js';

export async function getMyFavorites(req, res) {
  const data = await listCustomerFavorites(req.user.userId);
  res.json({ success: true, data });
}

export async function getMyFavoriteIds(req, res) {
  const data = await listCustomerFavoriteIds(req.user.userId);
  res.json({ success: true, data });
}

export async function addMyFavorite(req, res) {
  const data = await saveFavorite(req.user.userId, req.params.workerProfileId);
  res.status(201).json({ success: true, data });
}

export async function removeMyFavorite(req, res) {
  const data = await deleteFavorite(req.user.userId, req.params.workerProfileId);
  res.json({ success: true, data });
}
