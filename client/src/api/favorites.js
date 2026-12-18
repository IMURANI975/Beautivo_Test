import api from './axios';

export async function fetchMyFavorites() {
  const { data } = await api.get('/favorites');
  return data.data;
}

export async function fetchMyFavoriteIds() {
  const { data } = await api.get('/favorites/ids');
  return data.data;
}

export async function addFavorite(workerProfileId) {
  const { data } = await api.post(`/favorites/${workerProfileId}`);
  return data.data;
}

export async function removeFavorite(workerProfileId) {
  const { data } = await api.delete(`/favorites/${workerProfileId}`);
  return data.data;
}
