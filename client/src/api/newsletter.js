import api from './axios';

export async function subscribeToNewsletter(email, source = 'footer') {
  const { data } = await api.post('/newsletter/subscribe', { email, source });
  return data.data;
}
