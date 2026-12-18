import api from './axios';

export async function fetchServiceCatalog(categoryId) {
  const { data } = await api.get('/services', { params: { categoryId } });
  return data.data;
}

export async function fetchMyServices() {
  const { data } = await api.get('/services/me');
  return data.data;
}

export async function addMyService(payload) {
  const { data } = await api.post('/services', payload);
  return data.data;
}

export async function updateMyService(id, payload) {
  const { data } = await api.put(`/services/${id}`, payload);
  return data.data;
}

export async function removeMyService(id) {
  const { data } = await api.delete(`/services/${id}`);
  return data.data;
}
