import api from './axios';

export async function loginUser(credentials) {
  const { data } = await api.post('/auth/login', credentials);
  return data.data;
}

export async function registerUser(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data.data;
}

export async function verifyEmail(payload) {
  const { data } = await api.post('/auth/verify-email', payload);
  return data.data;
}

export async function resendVerificationCode(payload) {
  const { data } = await api.post('/auth/resend-verification', payload);
  return data.data;
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data.data.user;
}

export async function refreshAccessToken() {
  const { data } = await api.post('/auth/refresh');
  return data.data;
}

export async function logoutUser() {
  const { data } = await api.post('/auth/logout');
  return data.data;
}
