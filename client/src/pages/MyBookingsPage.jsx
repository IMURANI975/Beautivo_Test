import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import BookingCard from '../components/BookingCard';
import { cancelBooking, fetchCustomerBookings } from '../api/bookings';
import { payForBooking } from '../api/payments';
import { fetchMyReviews, submitReview } from '../api/reviews';
import { formatCurrency } from '../utils/format.js';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [reviewedIds, setReviewedIds] = useState(() => new Set());
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [reviewing, setReviewing] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: '5', comment: '' });

  useEffect(() => {
    let active = true;

    Promise.all([fetchCustomerBookings(), fetchMyReviews()])
      .then(([bookingData, reviewData]) => {
        if (!active) return;
        setBookings(bookingData);
        setReviewedIds(new Set(reviewData.map((review) => review.booking_public_reference).filter(Boolean)));
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(() => {
    const result = { all: bookings.length };
    for (const booking of bookings) {
      result[booking.status] = (result[booking.status] || 0) + 1;
    }
    return result;
  }, [bookings]);

  const visible = filter === 'all' ? bookings : bookings.filter((booking) => booking.status === filter);

  function replaceBooking(updated) {
    setBookings((current) => current.map((booking) => (booking.public_reference === updated.public_reference ? { ...booking, ...updated } : booking)));
  }

  async function handleCancel(booking) {
    setError(null);
    setNotice(null);
    setBusyId(booking.public_reference);
    try {
      await cancelBooking(booking.public_reference);
      replaceBooking({ public_reference: booking.public_reference, status: 'cancelled' });
      setNotice(`Booking ${booking.public_reference} cancelled.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handlePay(booking) {
    setError(null);
    setNotice(null);
    setBusyId(booking.public_reference);
    try {
      await payForBooking(booking.public_reference, Number(booking.total_amount));
      replaceBooking({ public_reference: booking.public_reference, payment_status: 'paid' });
      setNotice(`Payment received for booking ${booking.public_reference}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  function openReview(booking) {
    setReviewing(booking.public_reference);
    setReviewForm({ rating: '5', comment: '' });
    setError(null);
    setNotice(null);
  }

  async function handleReview(event) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setBusyId(reviewing);
    try {
      await submitReview({
        bookingId: reviewing,
        rating: Number(reviewForm.rating),
        comment: reviewForm.comment.trim() || undefined,
      });
      setReviewedIds((current) => new Set(current).add(reviewing));
      setReviewing(null);
      setNotice('Thanks! Your review is now live on the professional profile.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20">
        <p className="text-gray-500">Loading your bookings…</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Customer dashboard</p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">My bookings</h1>
          <p className="mt-2 text-gray-600">Track requests, pay for appointments and review completed visits.</p>
        </div>
        <Link
          to="/discover"
          className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Book another professional
        </Link>
      </div>

      {error ? (
        <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700 ring-1 ring-red-200">{error}</div>
      ) : null}
      {notice ? (
        <div className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-700 ring-1 ring-green-200">{notice}</div>
      ) : null}

      <div className="mt-8 flex flex-wrap gap-1 rounded-full border border-gray-200 bg-white p-1">
        {FILTERS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => setFilter(entry.id)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
              filter === entry.id ? 'bg-brand-600 text-white shadow-sm' : 'text-gray-600 hover:bg-brand-50'
            }`}
          >
            {entry.label}
            {counts[entry.id] ? ` (${counts[entry.id]})` : ''}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {visible.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-gray-300 bg-white p-10 text-center">
            <p className="text-gray-600">
              {filter === 'all' ? 'You have no bookings yet.' : `No ${filter} bookings.`}
            </p>
            <Link to="/discover" className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:text-brand-600">
              Discover professionals →
            </Link>
          </div>
        ) : (
          visible.map((booking) => {
            const canCancel = ['pending', 'confirmed'].includes(booking.status);
            const canPay = booking.payment_status !== 'paid' && !['cancelled', 'rejected'].includes(booking.status);
            const reviewed = reviewedIds.has(booking.public_reference);
            const busy = busyId === booking.public_reference;

            return (
              <div key={booking.public_reference}>
                <BookingCard
                  booking={booking}
                  role="customer"
                  actions={
                    <>
                      {canPay ? (
                        <button
                          type="button"
                          onClick={() => handlePay(booking)}
                          disabled={busy}
                          className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
                        >
                          {busy ? 'Processing…' : `Pay ${formatCurrency(booking.total_amount)}`}
                        </button>
                      ) : null}
                      {booking.status === 'completed' && !reviewed ? (
                        <button
                          type="button"
                          onClick={() => openReview(booking)}
                          className="rounded-full border border-brand-200 px-4 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
                        >
                          Leave a review
                        </button>
                      ) : null}
                      {booking.status === 'completed' && reviewed ? (
                        <span className="inline-flex items-center rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700 ring-1 ring-green-200">
                          Reviewed
                        </span>
                      ) : null}
                      {canCancel ? (
                        <button
                          type="button"
                          onClick={() => handleCancel(booking)}
                          disabled={busy}
                          className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                        >
                          Cancel booking
                        </button>
                      ) : null}
                      {booking.status === 'completed' ? (
                        <Link
                          to={`/professionals/${booking.worker_profile_id}`}
                          className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                        >
                          View professional
                        </Link>
                      ) : null}
                    </>
                  }
                />

                {reviewing === booking.public_reference ? (
                  <form
                    onSubmit={handleReview}
                    className="mt-2 space-y-3 rounded-2xl border border-brand-200 bg-brand-50/50 p-5"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">Review your visit</h3>
                      <button
                        type="button"
                        onClick={() => setReviewing(null)}
                        className="text-sm text-gray-500 hover:text-gray-700"
                      >
                        Cancel
                      </button>
                    </div>
                    <label className="block">
                      <span className="text-sm font-medium text-gray-700">Rating</span>
                      <select
                        value={reviewForm.rating}
                        onChange={(event) => setReviewForm((current) => ({ ...current, rating: event.target.value }))}
                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      >
                        {[5, 4, 3, 2, 1].map((rating) => (
                          <option key={rating} value={rating}>
                            {rating} star{rating === 1 ? '' : 's'}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="text-sm font-medium text-gray-700">Comment (optional)</span>
                      <textarea
                        rows={3}
                        value={reviewForm.comment}
                        onChange={(event) => setReviewForm((current) => ({ ...current, comment: event.target.value }))}
                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                        placeholder="How was your experience?"
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={busyId === booking.public_reference}
                      className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
                    >
                      {busyId === booking.public_reference ? 'Posting…' : 'Post review'}
                    </button>
                  </form>
                ) : null}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
