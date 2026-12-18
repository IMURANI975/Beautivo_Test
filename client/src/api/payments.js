import api from './axios';

export async function payForBooking(bookingId, amount) {
  const { data } = await api.post(`/payments/${bookingId}`, {
    amount,
    method: 'card',
    autoComplete: true,
  });
  return data.data;
}

export async function fetchBookingPayments(bookingId) {
  const { data } = await api.get(`/payments/${bookingId}`);
  return data.data;
}
