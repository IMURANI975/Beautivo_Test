import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelBooking, fetchCustomerBookingHistory } from '../api/bookings';
import { payForBooking } from '../api/payments';
import { fetchMyReviews, submitReview } from '../api/reviews';
import BookingHistoryTable from '../components/BookingHistoryTable';
import PaginationControls from '../components/PaginationControls';
import { formatCurrency } from '../utils/format.js';

const PAGE_SIZE = 10;
const FILTERS = [
  { id: '', label: 'All bookings' },
  { id: 'pending', label: 'Pending' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
  { id: 'rejected', label: 'Rejected' },
];

export default function CustomerBookingHistoryPage() {
  const [bookings, setBookings] = useState([]);
  const [total, setTotal] = useState(0);
  const [reviewedIds, setReviewedIds] = useState(() => new Set());
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [reviewing, setReviewing] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: '5', comment: '', photos: [] });
  const reviewFormRef = useRef(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchCustomerBookingHistory({ page, limit: PAGE_SIZE, status: filter || undefined }),
      fetchMyReviews(),
    ])
      .then(([history, reviews]) => {
        if (!active) return;
        setBookings(history.bookings);
        setTotal(history.total);
        setReviewedIds(new Set(reviews.map((review) => review.booking_public_reference).filter(Boolean)));
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [filter, page, refresh]);

  useEffect(() => {
    if (reviewing === null || !reviewFormRef.current) return;
    reviewFormRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    reviewFormRef.current.querySelector('select')?.focus({ preventScroll: true });
  }, [reviewing]);

  function chooseFilter(status) {
    if (status === filter) return;
    setLoading(true);
    setPage(1);
    setFilter(status);
  }

  function changePage(nextPage) {
    setLoading(true);
    setPage(nextPage);
  }

  function refreshHistory() {
    setLoading(true);
    setRefresh((current) => current + 1);
  }

  async function handlePay(booking) {
    setError(null);
    setNotice(null);
    setBusyId(booking.public_reference);
    try {
      await payForBooking(booking.public_reference, Number(booking.total_amount));
      setNotice(`Payment received for booking ${booking.public_reference}.`);
      refreshHistory();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleCancel(booking) {
    setError(null);
    setNotice(null);
    setBusyId(booking.public_reference);
    try {
      await cancelBooking(booking.public_reference);
      setNotice(`Booking ${booking.public_reference} cancelled.`);
      refreshHistory();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  function openReview(booking) {
    setReviewing(booking.public_reference);
    setReviewForm({ rating: '5', comment: '', photos: [] });
    setError(null);
    setNotice(null);
  }

  async function handleReview(event) {
    event.preventDefault();
    if (reviewing === null) return;
    setError(null);
    setNotice(null);
    setBusyId(reviewing);
    try {
      await submitReview({
        bookingId: reviewing,
        rating: Number(reviewForm.rating),
        comment: reviewForm.comment.trim() || undefined,
        photos: reviewForm.photos,
      });
      setReviewedIds((current) => new Set(current).add(reviewing));
      setReviewing(null);
      setNotice('Thanks! Your review is now live on the professional profile.');
      refreshHistory();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  function renderActions(booking) {
    const isBusy = busyId === booking.public_reference;
    return (
      <div className="flex min-w-32 flex-col items-end gap-2">
        {booking.payment_status !== 'paid' && !['cancelled', 'rejected'].includes(booking.status) ? (
          <button
            type="button"
            onClick={() => handlePay(booking)}
            disabled={isBusy}
            className="rounded-full bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {isBusy ? 'Processing…' : `Pay ${formatCurrency(booking.total_amount)}`}
          </button>
        ) : null}
        {booking.status === 'completed' && !reviewedIds.has(booking.public_reference) ? (
          <button
            type="button"
            onClick={() => openReview(booking)}
            aria-expanded={reviewing === booking.public_reference}
            aria-controls="booking-review-form"
            className="rounded-full border border-brand-200 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
          >
            Leave a review
          </button>
        ) : null}
        {booking.status === 'completed' && reviewedIds.has(booking.public_reference) ? (
          <span className="text-xs font-semibold text-green-700">Reviewed</span>
        ) : null}
        {['pending', 'confirmed'].includes(booking.status) ? (
          <button
            type="button"
            onClick={() => handleCancel(booking)}
            disabled={isBusy}
            className="rounded-full border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
        ) : null}
        {booking.status === 'completed' ? (
          <Link to={`/professionals/${booking.worker_public_reference || booking.worker_profile_id}`} className="text-xs font-semibold text-brand-700 hover:underline">
            View professional
          </Link>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Customer dashboard</p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">Booking history</h1>
          <p className="mt-2 text-gray-600">View, pay for, cancel and review your appointments.</p>
        </div>
        <Link to="/discover" className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
          Book a professional
        </Link>
      </div>

      {error ? <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div> : null}
      {notice ? <div role="status" className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">{notice}</div> : null}

      <div className="mt-8 flex flex-wrap gap-2" aria-label="Filter booking history">
        {FILTERS.map((entry) => (
          <button
            key={entry.id || 'all'}
            type="button"
            onClick={() => chooseFilter(entry.id)}
            aria-pressed={filter === entry.id}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              filter === entry.id ? 'bg-brand-600 text-white' : 'border border-gray-200 bg-white text-gray-600 hover:bg-brand-50'
            }`}
          >
            {entry.label}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {loading ? (
          <p role="status" className="rounded-2xl bg-white p-8 text-center text-gray-500">Loading booking history…</p>
        ) : (
          <>
            <BookingHistoryTable
              bookings={bookings}
              role="customer"
              actions={renderActions}
              emptyMessage={filter ? `No ${filter} bookings found.` : 'You have no bookings yet.'}
            />
            <PaginationControls page={page} limit={PAGE_SIZE} total={total} onPageChange={changePage} />
          </>
        )}
      </div>

      {reviewing !== null ? (
        <form
          id="booking-review-form"
          ref={reviewFormRef}
          onSubmit={handleReview}
          aria-labelledby="booking-review-heading"
          className="mt-6 space-y-3 rounded-2xl border border-brand-200 bg-brand-50/50 p-5"
        >
          <div className="flex items-center justify-between">
            <h2 id="booking-review-heading" className="font-mono font-semibold text-gray-900">Review booking {reviewing}</h2>
            <button type="button" onClick={() => setReviewing(null)} className="text-sm text-gray-500 hover:text-gray-700">Close</button>
          </div>
          {error ? <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
          <label className="block text-sm font-medium text-gray-700">
            Rating
            <select
              value={reviewForm.rating}
              onChange={(event) => setReviewForm((current) => ({ ...current, rating: event.target.value }))}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2"
            >
              {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} star{rating === 1 ? '' : 's'}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium text-gray-700">
            Comment (optional)
            <textarea
              rows={3}
              value={reviewForm.comment}
              onChange={(event) => setReviewForm((current) => ({ ...current, comment: event.target.value }))}
              maxLength={2000}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2"
              placeholder="How was your experience?"
            />
          </label>
          <label className="block text-sm font-medium text-gray-700">
            Haircut photos (optional, up to 3 images)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(event) => setReviewForm((current) => ({
                ...current,
                photos: Array.from(event.target.files || []).slice(0, 3),
              }))}
              className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
            />
            <span className="mt-1 block text-xs text-gray-500">
              JPEG, PNG or WebP; maximum 5 MB each. {reviewForm.photos.map((photo) => photo.name).join(', ')}
            </span>
          </label>
          <button type="submit" disabled={busyId === reviewing} className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
            {busyId === reviewing ? 'Posting…' : 'Post review'}
          </button>
        </form>
      ) : null}
    </div>
  );
}
