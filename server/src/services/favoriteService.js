import { getWorkerProfileById } from '../repositories/workerRepository.js';
import {
  addFavorite,
  getCustomerFavorites,
  getFavoriteWorkerIds,
  removeFavorite,
} from '../repositories/favoriteRepository.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';

function parseWorkerProfileId(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new ValidationError('Worker profile ID must be a positive integer');
  }
  return id;
}

export async function listCustomerFavorites(customerId) {
  return getCustomerFavorites(customerId);
}

export async function listCustomerFavoriteIds(customerId) {
  return getFavoriteWorkerIds(customerId);
}

export async function saveFavorite(customerId, value) {
  const workerProfileId = parseWorkerProfileId(value);
  if (!(await getWorkerProfileById(workerProfileId))) {
    throw new NotFoundError('Worker profile not found');
  }
  await addFavorite(customerId, workerProfileId);
  return { workerProfileId, isFavorite: true };
}

export async function deleteFavorite(customerId, value) {
  const workerProfileId = parseWorkerProfileId(value);
  await removeFavorite(customerId, workerProfileId);
  return { workerProfileId, isFavorite: false };
}
