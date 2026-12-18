import api from '../api/axios';

export async function fetchHealth() {
  const { data } = await api.get('/health');
  return data;
}
