import api from './axios';

export async function fetchNotifications(options = {}) {
  const { data } = await api.get('/notifications', options);
  return data.data;
}

export async function markNotificationRead(id) {
  const { data } = await api.patch(`/notifications/${id}/read`);
  return data.data;
}

export async function markAllNotificationsRead() {
  const { data } = await api.patch('/notifications/read-all');
  return data.data;
}
