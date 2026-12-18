import api from './axios';

export async function fetchWorkerReviews(workerProfileId) {
  const { data } = await api.get(`/reviews/worker/${workerProfileId}`);
  return data.data;
}

export async function fetchMyReviews() {
  const { data } = await api.get('/reviews/customer');
  return data.data;
}

export async function submitReview(payload) {
  const review = {
    bookingId: payload.bookingId,
    rating: payload.rating,
    ...(payload.comment ? { comment: payload.comment } : {}),
  };
  const photos = payload.photos || [];

  if (photos.length === 0) {
    const { data } = await api.post('/reviews', review);
    return data.data;
  }

  const formData = new FormData();
  formData.append('bookingId', review.bookingId);
  formData.append('rating', review.rating);
  if (review.comment) formData.append('comment', review.comment);
  for (const photo of photos) {
    formData.append('photos', photo);
  }
  const { data } = await api.post('/reviews', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
}
