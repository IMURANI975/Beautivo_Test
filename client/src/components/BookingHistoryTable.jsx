import { formatCurrency, formatDate, formatTime, personName, titleCase } from '../utils/format.js';

export default function BookingHistoryTable({ bookings, role, actions, emptyMessage }) {
  if (!bookings.length) {
    return (
      <div className="rounded-3xl border border-dashed border-gray-300 bg-white p-10 text-center text-gray-600">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-3xl border border-gray-200 bg-white shadow-sm">
      <table className="w-full min-w-[980px] text-left text-sm">
        <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
          <tr>
            <th className="px-5 py-4 font-semibold">Booking</th>
            <th className="px-5 py-4 font-semibold">{role === 'customer' ? 'Professional' : 'Customer'}</th>
            <th className="px-5 py-4 font-semibold">Service</th>
            <th className="px-5 py-4 font-semibold">Appointment</th>
            <th className="px-5 py-4 font-semibold">Visit</th>
            <th className="px-5 py-4 font-semibold">Status</th>
            <th className="px-5 py-4 font-semibold">Payment</th>
            <th className="px-5 py-4 text-right font-semibold">Total</th>
            <th className="px-5 py-4"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {bookings.map((booking) => {
            const person = role === 'customer'
              ? booking.worker_salon_name || personName(booking.worker_first_name, booking.worker_last_name)
              : personName(booking.customer_first_name, booking.customer_last_name, booking.customer_email);
            return (
              <tr key={booking.public_reference} className="align-top">
                <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-semibold text-gray-900">{booking.public_reference}</td>
                <td className="px-5 py-4">
                  <p className="font-medium text-gray-900">{person}</p>
                  {role === 'worker' ? <p className="mt-1 text-xs text-gray-500">{booking.customer_email}</p> : null}
                </td>
                <td className="px-5 py-4 text-gray-700">{booking.service_name || 'Beauty service'}</td>
                <td className="whitespace-nowrap px-5 py-4 text-gray-700">
                  <p>{formatDate(booking.scheduled_date)}</p>
                  <p className="mt-1 text-xs text-gray-500">{formatTime(booking.start_time)}–{formatTime(booking.end_time)}</p>
                </td>
                <td className="px-5 py-4 text-gray-700">{titleCase(booking.service_type)}</td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700">
                    {titleCase(booking.status)}
                  </span>
                </td>
                <td className="px-5 py-4 text-gray-700">{titleCase(booking.payment_status)}</td>
                <td className="whitespace-nowrap px-5 py-4 text-right font-medium text-gray-900">
                  {formatCurrency(booking.total_amount)}
                </td>
                <td className="px-5 py-4 text-right">{actions(booking)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
