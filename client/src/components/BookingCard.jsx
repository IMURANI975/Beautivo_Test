import { formatCurrency, formatDate, formatTime, titleCase } from '../utils/format.js';

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-700 ring-amber-200',
  confirmed: 'bg-blue-50 text-blue-700 ring-blue-200',
  completed: 'bg-green-50 text-green-700 ring-green-200',
  cancelled: 'bg-gray-100 text-gray-600 ring-gray-200',
  rejected: 'bg-red-50 text-red-700 ring-red-200',
};

const PAYMENT_STYLES = {
  paid: 'text-green-700',
  pending: 'text-amber-700',
  failed: 'text-red-700',
  refunded: 'text-gray-600',
};

export function StatusBadge({ status }) {
  if (!status) return null;
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
        STATUS_STYLES[status] || 'bg-gray-100 text-gray-600 ring-gray-200'
      }`}
    >
      {titleCase(status)}
    </span>
  );
}

export default function BookingCard({ booking, role = 'customer', actions = null }) {
  const counterpart =
    role === 'worker'
      ? [booking.customer_first_name, booking.customer_last_name].filter(Boolean).join(' ') || 'Customer'
      : booking.worker_salon_name ||
        [booking.worker_first_name, booking.worker_last_name].filter(Boolean).join(' ') ||
        'Professional';

  return (
    <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-gray-900">{booking.service_name || 'Beauty service'}</h3>
          <p className="mt-0.5 text-sm text-gray-500">
            {role === 'worker' ? 'For ' : 'With '}
            <span className="font-medium text-gray-700">{counterpart}</span>
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <dl className="mt-4 grid gap-2 text-sm text-gray-600 sm:grid-cols-2">
        <div className="flex items-center gap-2 sm:col-span-2">
          <dt className="text-gray-400">Reference</dt>
          <dd className="font-mono text-xs font-semibold text-gray-800">{booking.public_reference}</dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="text-gray-400">When</dt>
          <dd className="font-medium text-gray-800">
            {formatDate(booking.scheduled_date)} · {formatTime(booking.start_time)}–{formatTime(booking.end_time)}
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="text-gray-400">Type</dt>
          <dd className="font-medium text-gray-800">{titleCase(booking.service_type)} visit</dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="text-gray-400">Total</dt>
          <dd className="font-semibold text-brand-700">{formatCurrency(booking.total_amount)}</dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="text-gray-400">Payment</dt>
          <dd className={`font-medium ${PAYMENT_STYLES[booking.payment_status] || 'text-gray-700'}`}>
            {titleCase(booking.payment_status || 'pending')}
          </dd>
        </div>
      </dl>

      {booking.notes ? (
        <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-sm text-gray-600">
          <span className="font-medium text-gray-700">Notes: </span>
          {booking.notes}
        </p>
      ) : null}

      {actions ? <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-100 pt-4">{actions}</div> : null}
    </article>
  );
}
