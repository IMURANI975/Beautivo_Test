import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAdminBookingHistory } from '../api/bookings';
import PaginationControls from '../components/PaginationControls';
import { formatCurrency, formatDate, formatTime, personName, titleCase } from '../utils/format.js';

const PAGE_SIZE = 25;
const STATUSES = ['', 'pending', 'confirmed', 'completed', 'rejected', 'cancelled'];

function addressText(booking) {
  return [
    booking.address_line1,
    booking.address_line2,
    booking.address_city,
    booking.address_state,
    booking.address_postal_code,
    booking.address_country,
  ].filter(Boolean).join(', ') || 'No address recorded';
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [total, setTotal] = useState(0);
  const [queryInput, setQueryInput] = useState('');
  const [filters, setFilters] = useState({ query: '', status: '' });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    fetchAdminBookingHistory({ ...filters, page, limit: PAGE_SIZE })
      .then((result) => {
        if (!active) return;
        setBookings(result.bookings);
        setTotal(result.total);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [filters, page]);

  function searchBookings(event) {
    event.preventDefault();
    const query = queryInput.trim();
    if (query === filters.query) return;
    setPage(1);
    setLoading(true);
    setFilters((current) => ({ ...current, query }));
  }

  function changeStatus(status) {
    if (status === filters.status) return;
    setPage(1);
    setLoading(true);
    setFilters((current) => ({ ...current, status }));
  }

  function changePage(nextPage) {
    setPage(nextPage);
    setLoading(true);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Administration</p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">All bookings</h1>
          <p className="mt-2 text-gray-600">Search the marketplace booking history and inspect appointment details.</p>
        </div>
        <Link to="/admin" className="rounded-full border border-brand-200 bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50">
          Manage users
        </Link>
      </div>

      {error ? <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div> : null}

      <form onSubmit={searchBookings} className="mb-5 grid gap-3 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm md:grid-cols-[1fr_200px_auto]">
        <label className="sr-only" htmlFor="booking-search">Search bookings</label>
        <input
          id="booking-search"
          value={queryInput}
          onChange={(event) => setQueryInput(event.target.value)}
          maxLength={100}
          placeholder="Search booking ID, customer, professional, or service"
          className="rounded-xl border border-gray-300 px-4 py-3"
        />
        <label className="sr-only" htmlFor="booking-status">Filter by booking status</label>
        <select
          id="booking-status"
          value={filters.status}
          onChange={(event) => changeStatus(event.target.value)}
          className="rounded-xl border border-gray-300 px-4 py-3"
        >
          <option value="">All statuses</option>
          {STATUSES.filter(Boolean).map((status) => <option key={status} value={status}>{titleCase(status)}</option>)}
        </select>
        <button type="submit" className="rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700">Search</button>
      </form>

      <section aria-label="All marketplace bookings" className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-gray-900">Booking records</h2>
          <p className="text-sm text-gray-500">{total} total</p>
        </div>
        {loading ? <p role="status" className="p-6 text-sm text-gray-500">Loading bookings…</p> : null}
        {!loading && !bookings.length ? <p className="p-6 text-sm text-gray-500">No bookings match these filters.</p> : null}
        {!loading && bookings.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1080px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Booking</th>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Professional</th>
                  <th className="px-5 py-3 font-semibold">Service</th>
                  <th className="px-5 py-3 font-semibold">Appointment</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Payment</th>
                  <th className="px-5 py-3 text-right font-semibold">Total</th>
                  <th className="px-5 py-3 font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bookings.map((booking) => (
                  <tr key={booking.public_reference} className="align-top">
                    <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-semibold text-gray-900">{booking.public_reference}</td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">{personName(booking.customer_first_name, booking.customer_last_name)}</p>
                      <p className="mt-1 text-xs text-gray-500">{booking.customer_email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">{booking.worker_salon_name || personName(booking.worker_first_name, booking.worker_last_name)}</p>
                      <p className="mt-1 text-xs text-gray-500">{booking.worker_email}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-700">{booking.service_name || 'Beauty service'}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-gray-700">
                      <p>{formatDate(booking.scheduled_date)}</p>
                      <p className="mt-1 text-xs text-gray-500">{formatTime(booking.start_time)}–{formatTime(booking.end_time)}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-700">{titleCase(booking.status)}</td>
                    <td className="px-5 py-4 text-gray-700">{titleCase(booking.payment_status)}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-right font-medium text-gray-900">{formatCurrency(booking.total_amount)}</td>
                    <td className="px-5 py-4">
                      <details className="min-w-36">
                        <summary className="cursor-pointer font-semibold text-brand-700 hover:text-brand-900">View details</summary>
                        <dl className="mt-3 space-y-2 text-xs text-gray-600">
                          <div><dt className="font-semibold text-gray-800">Service type</dt><dd>{titleCase(booking.service_type)}</dd></div>
                          <div><dt className="font-semibold text-gray-800">Service price</dt><dd>{formatCurrency(booking.service_price)}</dd></div>
                          <div><dt className="font-semibold text-gray-800">Home visit fee</dt><dd>{formatCurrency(booking.home_service_fee)}</dd></div>
                          <div><dt className="font-semibold text-gray-800">Address</dt><dd>{addressText(booking)}</dd></div>
                          <div><dt className="font-semibold text-gray-800">Customer notes</dt><dd>{booking.notes || 'None'}</dd></div>
                          <div><dt className="font-semibold text-gray-800">Created</dt><dd>{formatDate(booking.created_at)}</dd></div>
                          <div><dt className="font-semibold text-gray-800">Booking date/time</dt><dd>{formatDate(booking.scheduled_date)} {formatTime(booking.start_time)}–{formatTime(booking.end_time)}</dd></div>
                        </dl>
                      </details>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
      {!loading ? <PaginationControls page={page} limit={PAGE_SIZE} total={total} onPageChange={changePage} /> : null}
    </div>
  );
}
