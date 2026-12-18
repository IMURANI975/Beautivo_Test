import api from './axios';

export async function createBooking(payload) {
  const { data } = await api.post('/bookings', payload);
  return data.data;
}

export async function fetchCustomerBookings(status) {
  const { data } = await api.get('/bookings/customer', { params: { status } });
  return data.data;
}

export async function fetchWorkerBookings(status) {
  const { data } = await api.get('/bookings/worker', { params: { status } });
  return data.data;
}

export async function fetchCustomerBookingHistory(filters = {}, options = {}) {
  const { data } = await api.get('/bookings/customer/history', { params: filters, ...options });
  return data.data;
}

export async function fetchWorkerBookingHistory(filters = {}, options = {}) {
  const { data } = await api.get('/bookings/worker/history', { params: filters, ...options });
  return data.data;
}

export async function fetchAdminBookingHistory(filters = {}, options = {}) {
  const { data } = await api.get('/admin/bookings', { params: filters, ...options });
  return data.data;
}

export async function fetchBooking(id) {
  const { data } = await api.get(`/bookings/${id}`);
  return data.data;
}

export async function cancelBooking(id) {
  const { data } = await api.put(`/bookings/${id}/cancel`);
  return data.data;
}

export async function updateBookingStatus(id, status) {
  const { data } = await api.put(`/bookings/${id}/status`, { status });
  return data.data;
}

export async function fetchAddresses() {
  const { data } = await api.get('/addresses');
  return data.data;
}

export async function createAddress(payload) {
  const { data } = await api.post('/addresses', payload);
  return data.data;
}
