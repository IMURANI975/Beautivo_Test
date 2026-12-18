import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import BookingCard from '../components/BookingCard';
import { fetchWorkerBookings, updateBookingStatus } from '../api/bookings';
import { useAuth } from '../hooks/useAuth.js';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Requests' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

const ACTIONS = {
  pending: [
    { status: 'confirmed', label: 'Confirm', primary: true },
    { status: 'rejected', label: 'Reject' },
  ],
  confirmed: [
    { status: 'completed', label: 'Mark completed', primary: true },
    { status: 'cancelled', label: 'Cancel' },
  ],
};

export default function WorkerBookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (!user?.workerProfileId) return undefined;

    let active = true;
    fetchWorkerBookings()
      .then((data) => {
        if (active) setBookings(data);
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
  }, [user]);

  const counts = useMemo(() => {
    const result = { all: bookings.length };
    for (const booking of bookings) {
      result[booking.status] = (result[booking.status] || 0) + 1;
    }
    return result;
  }, [bookings]);

  const visible = filter === 'all' ? bookings : bookings.filter((booking) => booking.status === filter);

  async function handleStatus(booking, status) {
    setError(null);
    setNotice(null);
    setBusyId(booking.public_reference);
    try {
      await updateBookingStatus(booking.public_reference, status);
      setBookings((current) =>
        current.map((entry) => (entry.public_reference === booking.public_reference ? { ...entry, status } : entry)),
      );
      setNotice(`Booking ${booking.public_reference} marked ${status}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (!user?.workerProfileId) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-3xl border border-brand-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-gray-900">Set up your profile first</h1>
          <p className="mt-2 text-gray-600">
            Add your professional details and services before customers can send you booking requests.
          </p>
          <Link
            to="/worker/setup"
            className="mt-6 inline-block rounded-full bg-brand-600 px-6 py-3 font-semibold text-white transition hover:bg-brand-700"
          >
            Create your profile
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20">
        <p className="text-gray-500">Loading booking requests…</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Worker dashboard</p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">Booking requests</h1>
          <p className="mt-2 text-gray-600">Confirm new requests, complete visits and keep your calendar tidy.</p>
        </div>
        <Link
          to="/worker/profile"
          className="rounded-full border border-brand-200 bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
        >
          Manage services &amp; hours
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
          <div className="rounded-3xl border border-dashed border-gray-300 bg-white p-10 text-center text-gray-600">
            {filter === 'all' ? 'No booking requests yet.' : `No ${filter} bookings.`}
          </div>
        ) : (
          visible.map((booking) => {
            const actions = ACTIONS[booking.status] || [];
            const busy = busyId === booking.public_reference;

            return (
              <BookingCard
                key={booking.public_reference}
                booking={booking}
                role="worker"
                actions={
                  actions.length > 0 ? (
                    <>
                      {actions.map((action) => (
                        <button
                          key={action.status}
                          type="button"
                          onClick={() => handleStatus(booking, action.status)}
                          disabled={busy}
                          className={
                            action.primary
                              ? 'rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50'
                              : 'rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50'
                          }
                        >
                          {busy ? 'Updating…' : action.label}
                        </button>
                      ))}
                      <Link
                        to={`/professionals/${booking.worker_profile_id}`}
                        className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                      >
                        View listing
                      </Link>
                    </>
                  ) : null
                }
              />
            );
          })
        )}
      </div>
    </div>
  );
}
