import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import BookingCard from '../components/BookingCard';
import { updateBookingStatus } from '../api/bookings';
import { fetchWorkerReviews } from '../api/reviews';
import { useAuth } from '../hooks/useAuth.js';
import { formatCurrency, formatDate } from '../utils/format.js';

function StatCard({ label, value, tone = 'default', hint = null }) {
  const toneClass =
    tone === 'positive' ? 'text-green-600' : tone === 'warning' ? 'text-amber-600' : 'text-gray-900';
  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`mt-2 text-3xl font-semibold ${toneClass}`}>{value}</p>
      {hint ? <p className="mt-1 text-xs text-gray-400">{hint}</p> : null}
    </div>
  );
}

function BookingList({ title, bookings, emptyMessage, role, actions, footer }) {
  return (
    <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        {footer}
      </div>
      {bookings && bookings.length > 0 ? (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <BookingCard key={booking.public_reference} booking={booking} role={role} actions={actions ? actions(booking) : null} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-500">{emptyMessage}</p>
      )}
    </section>
  );
}

function CustomerDashboard({ dashboard }) {
  const statusCounts = dashboard.summary?.statusCounts ?? {};
  const paymentSummary = dashboard.summary?.paymentSummary ?? {};

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pending" value={statusCounts.pending ?? 0} tone="warning" />
        <StatCard label="Confirmed" value={statusCounts.confirmed ?? 0} />
        <StatCard label="Completed" value={statusCounts.completed ?? 0} tone="positive" />
        <StatCard label="Total spent" value={formatCurrency(paymentSummary.totalSpent)} />
      </div>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-brand-100 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">My Favourite Barbers</h2>
          <p className="mt-1 text-sm text-gray-600">Keep your favourite professionals close for your next booking.</p>
        </div>
        <Link
          to="/favorites"
          className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          View favourites
        </Link>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <BookingList
          title="Upcoming bookings"
          bookings={dashboard.upcomingBookings}
          emptyMessage="No upcoming bookings in the next 7 days."
          role="customer"
          footer={
            <Link to="/bookings" className="text-sm font-semibold text-brand-700 hover:text-brand-600">
              Manage all →
            </Link>
          }
        />
        <BookingList
          title="Recent bookings"
          bookings={dashboard.recentBookings}
          emptyMessage="You have no bookings yet."
          role="customer"
          footer={
            <Link to="/discover" className="text-sm font-semibold text-brand-700 hover:text-brand-600">
              Book again →
            </Link>
          }
        />
      </div>
    </>
  );
}

function WorkerDashboard({ dashboard, onStatusChange, busyId, workerProfileId }) {
  const statusCounts = dashboard.summary?.statusCounts ?? {};
  const reviewSummary = dashboard.reviewSummary ?? {};
  const [reviews, setReviews] = useState([]);
  const [reviewError, setReviewError] = useState(null);

  useEffect(() => {
    let active = true;
    if (!workerProfileId) return undefined;
    fetchWorkerReviews(workerProfileId)
      .then((data) => {
        if (active) setReviews(data.slice(0, 5));
      })
      .catch((requestError) => {
        if (active) setReviewError(requestError.message);
      });
    return () => {
      active = false;
    };
  }, [workerProfileId]);

  function actions(booking) {
    if (booking.status !== 'pending') return null;
    return (
      <>
        <button
          type="button"
          onClick={() => onStatusChange(booking, 'confirmed')}
          disabled={busyId === booking.public_reference}
          className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
        >
          {busyId === booking.public_reference ? 'Updating…' : 'Confirm'}
        </button>
        <button
          type="button"
          onClick={() => onStatusChange(booking, 'rejected')}
          disabled={busyId === booking.public_reference}
          className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
        >
          Reject
        </button>
      </>
    );
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pending requests" value={statusCounts.pending ?? 0} tone="warning" />
        <StatCard label="Confirmed" value={statusCounts.confirmed ?? 0} />
        <StatCard label="Completed" value={statusCounts.completed ?? 0} tone="positive" />
        <StatCard label="Revenue" value={formatCurrency(dashboard.summary?.revenue)} tone="positive" />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Average rating" value={reviewSummary.averageRating ?? 0} hint="From customer reviews" />
        <StatCard label="Total reviews" value={reviewSummary.totalReviews ?? 0} />
        <StatCard label="Unpaid bookings" value={dashboard.summary?.unpaidCount ?? 0} tone="warning" />
      </div>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-brand-100 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">My Location</h2>
          <p className="mt-1 text-sm text-gray-600">
            Set your workplace or service area and choose whether customers can see it.
          </p>
        </div>
        <Link
          to="/worker/profile?tab=location"
          className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Manage location
        </Link>
      </section>

      <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Customer reviews</h2>
        {reviewError ? <p role="alert" className="mt-3 text-sm text-red-600">{reviewError}</p> : null}
        {!reviewError && reviews.length === 0 ? (
          <p className="mt-3 text-sm text-gray-500">Completed appointment reviews will appear here.</p>
        ) : null}
        {reviews.length ? (
          <ul className="mt-4 space-y-3">
            {reviews.map((review) => (
              <li key={review.id} className="rounded-2xl bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-gray-900">
                    {[review.first_name, review.last_name].filter(Boolean).join(' ') || 'Customer'}
                  </p>
                  <span className="text-amber-600" aria-label={`${review.rating} out of 5 stars`}>
                    {'★'.repeat(Number(review.rating))}
                  </span>
                </div>
                {review.comment ? <p className="mt-2 text-sm text-gray-600">{review.comment}</p> : null}
                {review.photos?.length ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {review.photos.map((photo) => (
                      <img
                        key={photo.id}
                        src={`${(import.meta.env.VITE_API_URL || '/api/v1').replace(/\/$/, '')}${photo.url}`}
                        alt="Customer haircut review"
                        loading="lazy"
                        className="h-16 w-16 rounded-lg object-cover"
                      />
                    ))}
                  </div>
                ) : null}
                <p className="mt-2 text-xs text-gray-400">{formatDate(review.created_at)}</p>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <BookingList
        title="Pending requests"
        bookings={dashboard.pendingRequests}
        emptyMessage="No pending requests at the moment."
        role="worker"
        actions={actions}
        footer={
          <Link to="/worker/bookings" className="text-sm font-semibold text-brand-700 hover:text-brand-600">
            All requests →
          </Link>
        }
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <BookingList
          title="Upcoming bookings"
          bookings={dashboard.upcomingBookings}
          emptyMessage="No upcoming bookings in the next 7 days."
          role="worker"
        />
        <BookingList
          title="Recent bookings"
          bookings={dashboard.recentBookings}
          emptyMessage="No bookings yet."
          role="worker"
        />
      </div>
    </>
  );
}

function AdminDashboard({ dashboard }) {
  const overview = dashboard.overview ?? {};
  const users = overview.users ?? {};
  const bookings = overview.bookings ?? {};
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Customers" value={users.customers ?? 0} />
        <StatCard label="Workers" value={users.workers ?? 0} />
        <StatCard label="Admins" value={users.admins ?? 0} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Total bookings" value={bookings.total ?? 0} />
        <StatCard label="Total revenue" value={formatCurrency(bookings.totalRevenue)} tone="positive" />
      </div>
      <Link
        to="/admin"
        className="inline-flex rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
      >
        Manage user accounts
      </Link>
      <Link
        to="/admin/bookings"
        className="ml-3 inline-flex rounded-full border border-brand-200 bg-white px-5 py-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
      >
        View all bookings
      </Link>
    </>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const needsSetup = user?.role === 'worker' && !user.workerProfileId;

  useEffect(() => {
    if (!user || needsSetup) {
      return undefined;
    }

    const controller = new AbortController();

    async function loadDashboard() {
      setError(null);
      setLoading(true);
      try {
        let route = '/dashboard/customer';
        if (user.role === 'worker') {
          route = '/dashboard/worker';
        } else if (user.role === 'admin') {
          route = '/dashboard/admin';
        }

        const response = await api.get(route, { signal: controller.signal });
        if (!controller.signal.aborted) {
          setDashboard(response.data.data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => controller.abort();
  }, [user, needsSetup]);

  async function handleWorkerStatus(booking, status) {
    setError(null);
    setNotice(null);
    setBusyId(booking.public_reference);
    try {
      await updateBookingStatus(booking.public_reference, status);
      setDashboard((current) => {
        if (!current) return current;
        const apply = (list) =>
          (list || []).map((entry) => (entry.public_reference === booking.public_reference ? { ...entry, status } : entry));
        const statusCounts = { ...(current.summary?.statusCounts || {}) };
        const previous = booking.status;
        statusCounts[previous] = Math.max(0, (statusCounts[previous] || 0) - 1);
        statusCounts[status] = (statusCounts[status] || 0) + 1;
        return {
          ...current,
          summary: { ...current.summary, statusCounts },
          pendingRequests:
            status === 'pending'
              ? current.pendingRequests
              : (current.pendingRequests || []).filter((entry) => entry.public_reference !== booking.public_reference),
          upcomingBookings: apply(current.upcomingBookings),
          recentBookings: apply(current.recentBookings),
        };
      });
      setNotice(`Booking ${booking.public_reference} marked ${status}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-semibold text-gray-900 mb-3">Dashboard requires login</h1>
        <p className="text-gray-600">Sign in or register to view your dashboard.</p>
      </div>
    );
  }

  const displayName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
            {user.role === 'worker' ? 'Worker' : user.role === 'admin' ? 'Admin' : 'Customer'} dashboard
          </p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">Welcome back, {displayName}</h1>
          <p className="text-gray-600">
            {user.role === 'worker'
              ? 'Here is how your business is doing.'
              : 'Your booking summary is shown below.'}
          </p>
        </div>
        {user.role === 'customer' ? (
          <Link
            to="/bookings"
            className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            My bookings
          </Link>
        ) : user.role === 'worker' ? (
          <div className="flex flex-wrap gap-2">
            <Link
              to="/worker/bookings"
              className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Booking requests
            </Link>
            <Link
              to={needsSetup ? '/worker/setup' : '/worker/profile'}
              className="rounded-full border border-brand-200 bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
            >
              {needsSetup ? 'Set up profile' : 'Manage profile'}
            </Link>
          </div>
        ) : null}
      </div>

      {error ? (
        <div className="rounded-xl bg-red-50 border border-red-200 p-5 text-red-700 mb-6">{error}</div>
      ) : null}
      {notice ? (
        <div className="rounded-xl bg-green-50 border border-green-200 p-5 text-green-700 mb-6">{notice}</div>
      ) : null}

      {needsSetup ? (
        <div className="rounded-3xl border border-brand-200 bg-white p-8 shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900">One more step to start receiving bookings</h2>
          <p className="mt-2 text-gray-600">
            Create your professional profile, then add the services you offer and the hours you work.
          </p>
          <Link
            to="/worker/setup"
            className="mt-5 inline-block rounded-full bg-brand-600 px-6 py-3 font-semibold text-white transition hover:bg-brand-700"
          >
            Create your profile
          </Link>
        </div>
      ) : loading ? (
        <p className="text-gray-500">Loading dashboard…</p>
      ) : dashboard ? (
        <div className="space-y-6">
          {user.role === 'worker' ? (
            <WorkerDashboard
              dashboard={dashboard}
              onStatusChange={handleWorkerStatus}
              busyId={busyId}
              workerProfileId={user.workerProfileId}
            />
          ) : user.role === 'admin' ? (
            <AdminDashboard dashboard={dashboard} />
          ) : (
            <CustomerDashboard dashboard={dashboard} />
          )}
        </div>
      ) : (
        !error && <p className="text-gray-500">No dashboard data available.</p>
      )}
    </div>
  );
}
