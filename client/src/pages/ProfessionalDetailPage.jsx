import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchPublicWorkerLocation, fetchWorkerById } from '../api/workers';
import { fetchMyFavoriteIds } from '../api/favorites';
import PublicWorkerLocation from '../components/PublicWorkerLocation';
import FavoriteButton from '../components/FavoriteButton';
import { createBooking, fetchAddresses, createAddress } from '../api/bookings';
import { fetchWorkerReviews } from '../api/reviews';
import { useAuth } from '../hooks/useAuth.js';
import { DAY_NAMES, formatCurrency, formatDate, formatDuration, formatTime } from '../utils/format.js';
import WorkerAvatar from '../components/WorkerAvatar';
import VerifiedWorkerBadge from '../components/VerifiedWorkerBadge';

function summarizeWorkingHours(workingHours) {
  if (!workingHours || workingHours.length === 0) return 'Schedule not published';

  const groups = new Map();
  for (const entry of workingHours) {
    const range = `${formatTime(entry.start_time)}–${formatTime(entry.end_time)}`;
    if (!groups.has(range)) groups.set(range, []);
    groups.get(range).push(Number(entry.day_of_week));
  }

  return [...groups.entries()]
    .map(([range, days]) => {
      const sorted = [...new Set(days)].sort((a, b) => a - b);
      return `${sorted.map((day) => DAY_NAMES[day] || 'Day').join(', ')} · ${range}`;
    })
    .join(' | ');
}

function Stars({ rating }) {
  const rounded = Math.round(Number(rating) || 0);
  return (
    <span className="inline-flex items-center gap-0.5 text-amber-500" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={star <= rounded ? '' : 'text-gray-300'}>
          ★
        </span>
      ))}
    </span>
  );
}

export default function ProfessionalDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [worker, setWorker] = useState(null);
  const [publicLocationState, setPublicLocationState] = useState({
    workerId: null,
    location: null,
    error: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedServiceId, setSelectedServiceId] = useState(null);
  const [serviceType, setServiceType] = useState('salon');
  const [scheduledDate, setScheduledDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [notes, setNotes] = useState('');
  const [addressId, setAddressId] = useState('');
  const [addresses, setAddresses] = useState([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState({
    addressLine1: '',
    city: '',
    state: '',
    country: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteError, setFavoriteError] = useState(null);

  useEffect(() => {
    let active = true;

    fetchWorkerById(id)
      .then((data) => {
        if (!active) return;
        setWorker(data);
        if (data.services?.length === 1) {
          setSelectedServiceId(data.services[0].id);
        }
        if (!data.allows_home_service) {
          setServiceType('salon');
        }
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
  }, [id]);

  useEffect(() => {
    let active = true;
    fetchPublicWorkerLocation(id)
      .then((data) => {
        if (active) setPublicLocationState({ workerId: id, location: data, error: null });
      })
      .catch((requestError) => {
        if (active) setPublicLocationState({ workerId: id, location: null, error: requestError.message });
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    let active = true;
    fetchWorkerReviews(id)
      .then((data) => {
        if (active) setReviews(data);
      })
      .catch(() => {
        if (active) setReviews([]);
      });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!user || user.role !== 'customer') return;

    fetchAddresses()
      .then((data) => {
        setAddresses(data);
        if (data.length > 0) setAddressId(String(data[0].id));
      })
      .catch(() => setAddresses([]));
  }, [user]);

  useEffect(() => {
    let active = true;
    if (!user || user.role !== 'customer') {
      return () => {
        active = false;
      };
    }

    fetchMyFavoriteIds()
      .then((ids) => {
        if (active) {
          setIsFavorite(ids.some((workerId) => Number(workerId) === Number(id)));
          setFavoriteError(null);
        }
      })
      .catch((requestError) => {
        if (active) setFavoriteError(requestError.message);
      });
    return () => {
      active = false;
    };
  }, [id, user]);

  const selectedService = worker?.services?.find((service) => service.id === selectedServiceId) || null;
  const homeServiceFee = serviceType === 'home' ? Number(worker?.home_service_fee || 0) : 0;
  const estimatedTotal = selectedService ? Number(selectedService.price) + homeServiceFee : 0;

  async function handleAddAddress(event) {
    event.preventDefault();
    setSubmitError(null);
    try {
      const created = await createAddress(addressForm);
      setAddresses((current) => [...current, created]);
      setAddressId(String(created.id));
      setShowAddressForm(false);
    } catch (err) {
      setSubmitError(err.message);
    }
  }

  async function handleBook(event) {
    event.preventDefault();
    setSubmitError(null);
    setSuccess(null);

    if (!user) {
      navigate('/login', { state: { from: `/professionals/${id}` } });
      return;
    }

    if (user.role !== 'customer') {
      setSubmitError('Only customer accounts can book a service. Sign in with a customer account.');
      return;
    }

    if (!selectedService) {
      setSubmitError('Choose a service to continue.');
      return;
    }

    if (serviceType === 'home' && !addressId) {
      setSubmitError('Add a home address before booking a home service.');
      return;
    }

    setSubmitting(true);
    try {
      const booking = await createBooking({
        workerProfileId: worker.id,
        workerServiceId: selectedService.id,
        serviceType,
        scheduledDate,
        startTime,
        notes: notes || undefined,
        addressId: serviceType === 'home' ? Number(addressId) : undefined,
      });
      setSuccess(`Booking request ${booking.public_reference} sent to ${worker.salon_name || worker.first_name}.`);
      setScheduledDate('');
      setStartTime('');
      setNotes('');
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20">
        <p className="text-gray-500">Loading professional…</p>
      </div>
    );
  }

  if (error || !worker) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold text-gray-900">Professional not found</h1>
        <p className="mt-2 text-gray-600">{error || 'This profile is unavailable.'}</p>
        <Link
          to="/discover"
          className="mt-6 inline-block rounded-full bg-brand-600 px-6 py-3 font-semibold text-white transition hover:bg-brand-700"
        >
          Back to discover
        </Link>
      </div>
    );
  }

  const displayName = worker.salon_name || `${worker.first_name} ${worker.last_name}`;
  const publicLocation = publicLocationState.workerId === id ? publicLocationState.location : null;
  const locationError = publicLocationState.workerId === id ? publicLocationState.error : null;
  const location = [worker.location_city, worker.location_state, worker.location_country]
    .filter(Boolean)
    .join(', ');

  const averageRating = reviews.length
    ? (reviews.reduce((total, review) => total + Number(review.rating || 0), 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <Link to="/discover" className="text-sm font-medium text-brand-700 hover:text-brand-600">
        ← Back to discover
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
            <div className="flex flex-wrap items-start gap-5">
              <WorkerAvatar worker={worker} size="3xl" />
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl font-bold text-gray-900">{displayName}</h1>
                  {worker.approval_status === 'APPROVED' || worker.is_verified ? <VerifiedWorkerBadge /> : null}
                </div>
                <p className="mt-1 text-gray-600">
                  {worker.first_name} {worker.last_name}
                </p>
                <p className="mt-2 text-sm text-gray-500">{location || 'Location not provided'}</p>
                {averageRating ? (
                  <p className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                    <Stars rating={averageRating} />
                    <span className="font-semibold text-gray-900">{averageRating}</span>
                    <span>({reviews.length} review{reviews.length === 1 ? '' : 's'})</span>
                  </p>
                ) : null}
              </div>
              <FavoriteButton
                workerId={worker.id}
                isFavorite={user?.role === 'customer' && isFavorite}
                onChange={setIsFavorite}
              />
            </div>
            {user?.role === 'customer' && favoriteError ? <p role="status" className="mt-3 text-sm text-amber-700">Your saved barbers could not be loaded.</p> : null}

            <p className="mt-6 text-gray-700">{worker.bio || 'This professional has not added a bio yet.'}</p>

            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4">
                <dt className="text-sm text-gray-500">Home service</dt>
                <dd className="mt-1 font-medium text-gray-900">
                  {worker.allows_home_service
                    ? `Available · ${formatCurrency(worker.home_service_fee)} call-out`
                    : 'Not offered'}
                </dd>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <dt className="text-sm text-gray-500">Working hours</dt>
                <dd className="mt-1 font-medium text-gray-900">{summarizeWorkingHours(worker.workingHours)}</dd>
              </div>
            </dl>
          </section>

          {publicLocation ? <PublicWorkerLocation location={publicLocation} workerId={id} /> : null}
          {locationError ? (
            <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              Workplace location could not be loaded.
            </p>
          ) : null}

          <section className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">Choose a service</h2>
            <p className="mt-1 text-sm text-gray-600">Select the service you would like to book.</p>

            {worker.services?.length > 0 ? (
              <ul className="mt-5 space-y-3">
                {worker.services.map((service) => {
                  const isSelected = service.id === selectedServiceId;
                  return (
                    <li key={service.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedServiceId(service.id)}
                        className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition ${
                          isSelected
                            ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-200'
                            : 'border-gray-200 hover:border-brand-300 hover:bg-brand-50/40'
                        }`}
                      >
                        <span>
                          <span className="block font-medium text-gray-900">{service.service_name}</span>
                          <span className="mt-0.5 block text-sm text-gray-500">
                            {service.category_name} · {formatDuration(service.duration_minutes)}
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block font-semibold text-brand-700">
                            {formatCurrency(service.price)}
                          </span>
                          <span className="text-xs text-gray-500">{isSelected ? 'Selected' : 'Select'}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-5 text-gray-500">This professional has not listed any services yet.</p>
            )}
          </section>

          <section className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-gray-900">Reviews</h2>
              {averageRating ? (
                <p className="flex items-center gap-2 text-sm text-gray-600">
                  <Stars rating={averageRating} />
                  <span className="font-semibold text-gray-900">{averageRating}</span>
                  <span>from {reviews.length} review{reviews.length === 1 ? '' : 's'}</span>
                </p>
              ) : null}
            </div>

            {reviews.length > 0 ? (
              <ul className="mt-5 space-y-4">
                {reviews.map((review) => (
                  <li key={review.id} className="rounded-2xl border border-gray-100 bg-slate-50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium text-gray-900">
                        {[review.first_name, review.last_name].filter(Boolean).join(' ') || 'Customer'}
                      </p>
                      <Stars rating={review.rating} />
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
                            className="h-24 w-24 rounded-xl object-cover"
                          />
                        ))}
                      </div>
                    ) : null}
                    <p className="mt-2 text-xs text-gray-400">{formatDate(review.created_at)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-gray-500">No reviews yet. Completed bookings can leave one.</p>
            )}
          </section>
        </div>

        <aside className="lg:col-span-1">
          <form
            onSubmit={handleBook}
            className="sticky top-24 space-y-4 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-gray-900">Book this professional</h2>

            <div className="rounded-2xl bg-slate-50 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Service</span>
                <span className="font-medium text-gray-900">
                  {selectedService ? selectedService.service_name : 'None selected'}
                </span>
              </div>
              <div className="mt-2 flex justify-between">
                <span className="text-gray-500">Price</span>
                <span className="font-medium text-gray-900">
                  {selectedService ? formatCurrency(selectedService.price) : '—'}
                </span>
              </div>
              {serviceType === 'home' ? (
                <div className="mt-2 flex justify-between">
                  <span className="text-gray-500">Home call-out</span>
                  <span className="font-medium text-gray-900">{formatCurrency(homeServiceFee)}</span>
                </div>
              ) : null}
              <div className="mt-3 flex justify-between border-t border-gray-200 pt-3">
                <span className="font-medium text-gray-700">Estimated total</span>
                <span className="font-semibold text-brand-700">{formatCurrency(estimatedTotal)}</span>
              </div>
            </div>

            <fieldset>
              <legend className="text-sm font-medium text-gray-700">Service type</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <label
                  className={`cursor-pointer rounded-xl border px-3 py-2 text-center text-sm ${
                    serviceType === 'salon' ? 'border-brand-500 bg-brand-50 font-medium text-brand-700' : 'border-gray-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="serviceType"
                    value="salon"
                    className="sr-only"
                    checked={serviceType === 'salon'}
                    onChange={() => setServiceType('salon')}
                  />
                  Salon visit
                </label>
                <label
                  className={`cursor-pointer rounded-xl border px-3 py-2 text-center text-sm ${
                    serviceType === 'home' ? 'border-brand-500 bg-brand-50 font-medium text-brand-700' : 'border-gray-200'
                  } ${worker.allows_home_service ? '' : 'cursor-not-allowed opacity-50'}`}
                >
                  <input
                    type="radio"
                    name="serviceType"
                    value="home"
                    className="sr-only"
                    disabled={!worker.allows_home_service}
                    checked={serviceType === 'home'}
                    onChange={() => setServiceType('home')}
                  />
                  Home visit
                </label>
              </div>
            </fieldset>

            <div>
              <label htmlFor="booking-date" className="text-sm font-medium text-gray-700">
                Date
              </label>
              <input
                id="booking-date"
                type="date"
                required
                value={scheduledDate}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(event) => setScheduledDate(event.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-3"
              />
            </div>

            <div>
              <label htmlFor="booking-time" className="text-sm font-medium text-gray-700">
                Start time
              </label>
              <input
                id="booking-time"
                type="time"
                required
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-3"
              />
            </div>

            {serviceType === 'home' ? (
              <div>
                <label htmlFor="booking-address" className="text-sm font-medium text-gray-700">
                  Home address
                </label>
                {addresses.length > 0 ? (
                  <select
                    id="booking-address"
                    value={addressId}
                    onChange={(event) => setAddressId(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-3"
                  >
                    {addresses.map((address) => (
                      <option key={address.id} value={address.id}>
                        {address.address_line1}, {address.city}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="mt-1 text-sm text-gray-500">No saved address yet.</p>
                )}

                {showAddressForm ? (
                  <div className="mt-3 space-y-2 rounded-2xl border border-gray-200 p-4">
                    {[
                      ['addressLine1', 'Address line 1'],
                      ['city', 'City'],
                      ['state', 'State / County'],
                      ['country', 'Country'],
                    ].map(([field, label]) => (
                      <input
                        key={field}
                        placeholder={label}
                        required
                        value={addressForm[field]}
                        onChange={(event) =>
                          setAddressForm((current) => ({ ...current, [field]: event.target.value }))
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      />
                    ))}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleAddAddress}
                        className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                      >
                        Save address
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        className="rounded-full border border-gray-300 px-4 py-2 text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(true)}
                    className="mt-2 text-sm font-medium text-brand-700 hover:text-brand-600"
                  >
                    + Add an address
                  </button>
                )}
              </div>
            ) : null}

            <div>
              <label htmlFor="booking-notes" className="text-sm font-medium text-gray-700">
                Notes <span className="text-gray-400">(optional)</span>
              </label>
              <textarea
                id="booking-notes"
                rows={2}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-3"
              />
            </div>

            {submitError ? (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200">{submitError}</div>
            ) : null}

            {success ? (
              <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700 ring-1 ring-green-200">
                {success}{' '}
                <Link to="/dashboard" className="font-semibold underline">
                  View dashboard
                </Link>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting || !selectedService}
              className="w-full rounded-full bg-brand-600 px-6 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
            >
              {submitting ? 'Sending request…' : user ? 'Request booking' : 'Sign in to book'}
            </button>

            {!user ? (
              <p className="text-center text-xs text-gray-500">
                You will be asked to sign in, then returned here to finish.
              </p>
            ) : null}
          </form>
        </aside>
      </div>
    </div>
  );
}
