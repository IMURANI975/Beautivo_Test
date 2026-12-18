import { useEffect, useState } from 'react';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../api/notifications';
import { formatDate, titleCase } from '../utils/format.js';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchNotifications({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setNotifications(data);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  async function markRead(notification) {
    if (!notification.id || notification.read_status === 'read') return;
    setBusyId(notification.id);
    setError(null);
    try {
      await markNotificationRead(notification.id);
      setNotifications((current) =>
        current.map((item) => item.id === notification.id ? { ...item, read_status: 'read' } : item));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  async function markAllRead() {
    setMarkingAll(true);
    setError(null);
    try {
      await markAllNotificationsRead();
      setNotifications((current) => current.map((item) => ({ ...item, read_status: 'read' })));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setMarkingAll(false);
    }
  }

  const unreadCount = notifications.filter((item) => item.id && item.read_status !== 'read').length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Your account</p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">Notifications</h1>
          <p className="mt-2 text-gray-600">
            {unreadCount ? `${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}` : 'You’re all caught up.'}
          </p>
        </div>
        <button
          type="button"
          onClick={markAllRead}
          disabled={!unreadCount || markingAll}
          className="rounded-full border border-brand-200 bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {markingAll ? 'Marking…' : 'Mark all as read'}
        </button>
      </div>

      {error ? <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div> : null}
      <section aria-label="Notification list" className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
        {loading ? <p role="status" className="p-6 text-gray-500">Loading notifications…</p> : null}
        {!loading && !notifications.length ? (
          <div className="p-10 text-center">
            <h2 className="font-semibold text-gray-900">No notifications yet</h2>
            <p className="mt-2 text-sm text-gray-500">Updates about bookings and your account will appear here.</p>
          </div>
        ) : null}
        {!loading && notifications.length ? (
          <ul className="divide-y divide-gray-100">
            {notifications.map((notification, index) => {
              const isUnread = Boolean(notification.id) && notification.read_status !== 'read';
              return (
                <li key={notification.id || `${notification.type}-${notification.created_at}-${index}`}>
                  <div className={`flex gap-4 p-5 sm:p-6 ${isUnread ? 'bg-brand-50/50' : ''}`}>
                    <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${isUnread ? 'bg-brand-600' : 'bg-gray-200'}`} aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-semibold text-gray-900">{notification.title}</h2>
                        <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600">
                          {titleCase(notification.type)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-6 text-gray-600">{notification.message}</p>
                      <p className="mt-2 text-xs text-gray-400">{formatDate(notification.created_at)}</p>
                    </div>
                    {isUnread ? (
                      <button
                        type="button"
                        onClick={() => markRead(notification)}
                        disabled={busyId === notification.id}
                        className="shrink-0 self-center text-sm font-semibold text-brand-700 hover:text-brand-900 disabled:opacity-50"
                      >
                        {busyId === notification.id ? 'Saving…' : 'Mark read'}
                      </button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : null}
      </section>
    </div>
  );
}
