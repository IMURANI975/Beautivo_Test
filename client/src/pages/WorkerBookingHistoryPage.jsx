import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchWorkerBookingHistory, updateBookingStatus } from '../api/bookings';
import { useAuth } from '../hooks/useAuth.js';
import BookingHistoryTable from '../components/BookingHistoryTable';
import PaginationControls from '../components/PaginationControls';

const PAGE_SIZE = 10;
const FILTERS = [
  { id: '', label: 'All bookings' },
  { id: 'pending', label: 'Requests' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
  { id: 'rejected', label: 'Rejected' },
];

export default function WorkerBookingHistoryPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (!user?.workerProfileId) return undefined;
    let active = true;
    fetchWorkerBookingHistory({ page, limit: PAGE_SIZE, status: filter || undefined })
      .then((history) => {
        if (!active) return;
        setBookings(history.bookings);
        setTotal(history.total);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [user?.workerProfileId, filter, page, refresh]);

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

  async function changeStatus(booking, status) {
    setError(null);
    setNotice(null);
    setBusyId(booking.public_reference);
    try {
      await updateBookingStatus(booking.public_reference, status);
      setNotice(`Booking ${booking.public_reference} marked ${status}.`);
      setLoading(true);
      setRefresh((current) => current + 1);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  function renderActions(booking) {
    const isBusy = busyId === booking.public_reference;
    if (booking.status === 'pending') {
      return (
        <div className="flex flex-col items-end gap-2">
          <button type="button" onClick={() => changeStatus(booking, 'confirmed')} disabled={isBusy} className="rounded-full bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50">
            {isBusy ? 'Updating…' : 'Confirm'}
          </button>
          <button type="button" onClick={() => changeStatus(booking, 'rejected')} disabled={isBusy} className="rounded-full border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50">
            Reject
          </button>
        </div>
      );
    }
    if (booking.status === 'confirmed') {
      return (
        <div className="flex flex-col items-end gap-2">
          <button type="button" onClick={() => changeStatus(booking, 'completed')} disabled={isBusy} className="rounded-full bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50">
            {isBusy ? 'Updating…' : 'Complete'}
          </button>
          <button type="button" onClick={() => changeStatus(booking, 'cancelled')} disabled={isBusy} className="rounded-full border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50">
            Cancel
          </button>
        </div>
      );
    }
    return <span className="text-xs text-gray-400">—</span>;
  }

  if (!user?.workerProfileId) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Set up your professional profile first</h1>
        <p className="mt-2 text-gray-600">Add your details and services to manage booking requests.</p>
        <Link to="/worker/setup" className="mt-6 inline-block rounded-full bg-brand-600 px-6 py-3 font-semibold text-white">Create profile</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Worker dashboard</p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">Booking history</h1>
          <p className="mt-2 text-gray-600">Review all client appointments and update bookings that need a response.</p>
        </div>
        <Link to="/worker/profile" className="rounded-full border border-brand-200 bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50">
          Manage services &amp; hours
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
              role="worker"
              actions={renderActions}
              emptyMessage={filter ? `No ${filter} bookings found.` : 'No booking history yet.'}
            />
            <PaginationControls page={page} limit={PAGE_SIZE} total={total} onPageChange={changePage} />
          </>
        )}
      </div>
    </div>
  );
}
