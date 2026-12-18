import api from './axios';

export async function fetchWorkers(filters = {}) {
  const { data } = await api.get('/workers', { params: filters });
  return data.data;
}

export async function fetchWorkerById(id) {
  const { data } = await api.get(`/workers/public/${id}`);
  return data.data;
}

export async function fetchMyWorkerProfile() {
  const { data } = await api.get('/workers/me');
  return data.data;
}

export async function fetchMyWorkerLocation() {
  const { data } = await api.get('/workers/me/location');
  return data.data;
}

export async function searchMyWorkerLocations(query) {
  const { data } = await api.get('/workers/me/location/search', { params: { q: query } });
  return data.data;
}

export async function reverseGeocodeMyWorkerLocation(latitude, longitude) {
  const { data } = await api.get('/workers/me/location/reverse', {
    params: { lat: latitude, lon: longitude },
  });
  return data.data;
}

export async function createMyWorkerLocation(payload) {
  const { data } = await api.post('/workers/me/location', payload);
  return data.data;
}

export async function updateMyWorkerLocation(payload) {
  const { data } = await api.put('/workers/me/location', payload);
  return data.data;
}

export async function deleteMyWorkerLocation() {
  const { data } = await api.delete('/workers/me/location');
  return data.data;
}

export async function fetchPublicWorkerLocation(id) {
  const { data } = await api.get(`/workers/${id}/location`);
  return data.data;
}

export async function fetchPublicServiceAreaMapCenter(id) {
  const { data } = await api.get(`/workers/${id}/location/area-map`);
  return data.data;
}

export async function createWorkerProfile(payload) {
  const { data } = await api.post('/workers', payload);
  return data.data;
}

export async function updateWorkerProfile(payload) {
  const { data } = await api.put('/workers/me', payload);
  return data.data;
}

export async function fetchCategories() {
  const { data } = await api.get('/categories');
  return data.data;
}
