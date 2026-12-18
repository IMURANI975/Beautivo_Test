import api from './axios';

export async function fetchWorkingHours() {
  const { data } = await api.get('/availability/working-hours');
  return data.data;
}

export async function addWorkingHour(payload) {
  const { data } = await api.post('/availability/working-hours', payload);
  return data.data;
}

export async function updateWorkingHour(id, payload) {
  const { data } = await api.put(`/availability/working-hours/${id}`, payload);
  return data.data;
}

export async function removeWorkingHour(id) {
  const { data } = await api.delete(`/availability/working-hours/${id}`);
  return data.data;
}
