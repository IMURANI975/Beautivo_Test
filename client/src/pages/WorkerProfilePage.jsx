import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import WorkerProfileForm from '../components/WorkerProfileForm';
import WorkerLocationManager from '../components/WorkerLocationManager';
import {
  fetchServiceCatalog,
  fetchMyServices,
  addMyService,
  updateMyService,
  removeMyService,
} from '../api/services';
import {
  addWorkingHour,
  fetchWorkingHours,
  removeWorkingHour,
} from '../api/availability';
import { fetchMyWorkerProfile, updateWorkerProfile } from '../api/workers';
import { DAY_NAMES, formatCurrency, formatDuration, formatTime } from '../utils/format.js';
import VerifiedWorkerBadge from '../components/VerifiedWorkerBadge';

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'location', label: 'My Location' },
  { id: 'services', label: 'Services' },
  { id: 'availability', label: 'Availability' },
];

export default function WorkerProfilePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = TABS.some((entry) => entry.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'profile';

  const [profile, setProfile] = useState(null);
  const [services, setServices] = useState([]);
  const [workingHours, setWorkingHours] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let active = true;

    Promise.all([fetchMyWorkerProfile(), fetchMyServices(), fetchWorkingHours(), fetchServiceCatalog()])
      .then(([profileData, serviceData, hourData, catalogData]) => {
        if (!active) return;
        setProfile(profileData);
        setServices(serviceData);
        setWorkingHours(hourData);
        setCatalog(catalogData);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 404) {
          navigate('/worker/setup', { replace: true });
        } else {
          setError(err.message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  function switchTab(nextTab) {
    setSearchParams(nextTab === 'profile' ? {} : { tab: nextTab });
  }

  async function handleProfileSave(payload) {
    setError(null);
    setNotice(null);
    try {
      const updated = await updateWorkerProfile(payload);
      setProfile((current) => ({ ...current, ...updated }));
      setNotice('Profile saved.');
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20">
        <p className="text-gray-500">Loading your profile…</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Worker dashboard</p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">Manage your professional profile</h1>
          <p className="mt-2 text-gray-600">
            Keep your details, services and working hours up to date so customers can book with confidence.
          </p>
        </div>
        {profile?.id ? (
          <Link
            to={`/professionals/${profile.id}`}
            className="rounded-full border border-brand-200 bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
          >
            View public profile
          </Link>
        ) : null}
      </div>

      {error ? (
        <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700 ring-1 ring-red-200">{error}</div>
      ) : null}
      {notice ? (
        <div className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-700 ring-1 ring-green-200">{notice}</div>
      ) : null}

      {profile?.approval_status ? (
        <div className={`mt-6 flex items-center gap-3 rounded-xl p-4 text-sm ring-1 ${
          profile.approval_status === 'APPROVED'
            ? 'bg-blue-50 text-blue-800 ring-blue-200'
            : profile.approval_status === 'REJECTED'
              ? 'bg-red-50 text-red-700 ring-red-200'
              : 'bg-amber-50 text-amber-700 ring-amber-200'
        }`}>
          {profile.approval_status === 'APPROVED' ? <VerifiedWorkerBadge /> : null}
          <span>
            Application status: <strong>{profile.approval_status}</strong>
            {profile.approval_status === 'PENDING' ? ' — an administrator is reviewing your worker application.' : ''}
            {profile.approval_status === 'REJECTED' ? ' — you cannot receive new bookings until an administrator approves you.' : ''}
          </span>
        </div>
      ) : null}

      <div className="mt-8 flex gap-1 overflow-x-auto rounded-full border border-gray-200 bg-white p-1">
        {TABS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => switchTab(entry.id)}
            className={`flex-1 whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              tab === entry.id ? 'bg-brand-600 text-white shadow-sm' : 'text-gray-600 hover:bg-brand-50'
            }`}
          >
            {entry.label}
            {entry.id === 'services' ? ` (${services.length})` : ''}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'profile' ? (
          <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-semibold text-gray-900">Public profile</h2>
            <p className="mt-1 text-sm text-gray-600">This is what customers see on your profile page.</p>
            <div className="mt-6">
              <WorkerProfileForm initialProfile={profile} onSubmit={handleProfileSave} submitLabel="Save changes" />
            </div>
          </section>
        ) : null}

        {tab === 'location' ? <WorkerLocationManager /> : null}

        {tab === 'services' ? (
          <ServicesSection
            catalog={catalog}
            services={services}
            setServices={setServices}
            onError={setError}
            onNotice={setNotice}
          />
        ) : null}

        {tab === 'availability' ? (
          <AvailabilitySection
            workingHours={workingHours}
            setWorkingHours={setWorkingHours}
            onError={setError}
            onNotice={setNotice}
          />
        ) : null}
      </div>
    </div>
  );
}

function ServicesSection({ catalog, services, setServices, onError, onNotice }) {
  const [form, setForm] = useState({ serviceId: '', price: '', durationMinutes: '' });
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);

  const usedIds = useMemo(() => new Set(services.map((service) => service.service_id)), [services]);
  const availableCatalog = catalog.filter((service) => !usedIds.has(service.id));

  const catalogByCategory = useMemo(() => {
    const groups = new Map();
    for (const service of availableCatalog) {
      if (!groups.has(service.category_name)) groups.set(service.category_name, []);
      groups.get(service.category_name).push(service);
    }
    return [...groups.entries()];
  }, [availableCatalog]);

  function selectService(serviceId) {
    const service = catalog.find((entry) => String(entry.id) === String(serviceId));
    setForm((current) => ({
      ...current,
      serviceId,
      durationMinutes: service ? String(service.base_duration_minutes) : current.durationMinutes,
    }));
  }

  async function handleAdd(event) {
    event.preventDefault();
    onError(null);
    onNotice(null);
    setSaving(true);
    try {
      const created = await addMyService({
        serviceId: Number(form.serviceId),
        price: Number(form.price),
        durationMinutes: Number(form.durationMinutes),
      });
      setServices((current) => [...current, created]);
      setForm({ serviceId: '', price: '', durationMinutes: '' });
      onNotice('Service added.');
    } catch (err) {
      onError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveEdit(id) {
    onError(null);
    onNotice(null);
    try {
      const updated = await updateMyService(id, {
        price: Number(editing.price),
        durationMinutes: Number(editing.durationMinutes),
      });
      setServices((current) => current.map((service) => (service.id === id ? updated : service)));
      setEditing(null);
      onNotice('Service updated.');
    } catch (err) {
      onError(err.message);
    }
  }

  async function handleToggle(service) {
    onError(null);
    onNotice(null);
    try {
      const updated = await updateMyService(service.id, { isActive: !service.is_active });
      setServices((current) => current.map((entry) => (entry.id === service.id ? updated : entry)));
    } catch (err) {
      onError(err.message);
    }
  }

  async function handleRemove(service) {
    onError(null);
    onNotice(null);
    try {
      await removeMyService(service.id);
      setServices((current) => current.filter((entry) => entry.id !== service.id));
      onNotice('Service removed.');
    } catch (err) {
      onError(err.message);
    }
  }

  const inputClass = 'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-200';

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-gray-900">Add a service</h2>
        <p className="mt-1 text-sm text-gray-600">Pick something from the catalog, then set your price and duration.</p>

        {availableCatalog.length === 0 ? (
          <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-gray-600">
            You have added every service in the catalog.
          </p>
        ) : (
          <form onSubmit={handleAdd} className="mt-5 space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Service</span>
              <select
                required
                value={form.serviceId}
                onChange={(event) => selectService(event.target.value)}
                className={`mt-1 ${inputClass}`}
              >
                <option value="">Choose a service…</option>
                {catalogByCategory.map(([category, entries]) => (
                  <optgroup key={category} label={category}>
                    {entries.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Price (RWF)</span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={form.price}
                  onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
                  className={`mt-1 ${inputClass}`}
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Duration (minutes)</span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={form.durationMinutes}
                  onChange={(event) => setForm((current) => ({ ...current, durationMinutes: event.target.value }))}
                  className={`mt-1 ${inputClass}`}
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
            >
              {saving ? 'Adding…' : 'Add service'}
            </button>
          </form>
        )}
      </section>

      <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-gray-900">Your services</h2>
        {services.length === 0 ? (
          <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-gray-600">
            No services yet. Add at least one so customers can book you.
          </p>
        ) : (
          <ul className="mt-5 space-y-3">
            {services.map((service) => (
              <li key={service.id} className="rounded-2xl border border-gray-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-900">{service.service_name}</p>
                    <p className="text-sm text-gray-500">{service.category_name}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${
                      service.is_active
                        ? 'bg-green-50 text-green-700 ring-green-200'
                        : 'bg-gray-100 text-gray-500 ring-gray-200'
                    }`}
                  >
                    {service.is_active ? 'Active' : 'Hidden'}
                  </span>
                </div>

                {editing?.id === service.id ? (
                  <div className="mt-3 flex flex-wrap items-end gap-2">
                    <label className="block">
                      <span className="text-xs text-gray-500">Price</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={editing.price}
                        onChange={(event) => setEditing((current) => ({ ...current, price: event.target.value }))}
                        className="w-24 rounded-lg border border-gray-300 px-2 py-1.5 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs text-gray-500">Minutes</span>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={editing.durationMinutes}
                        onChange={(event) =>
                          setEditing((current) => ({ ...current, durationMinutes: event.target.value }))
                        }
                        className="w-24 rounded-lg border border-gray-300 px-2 py-1.5 text-sm"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(service.id)}
                      className="rounded-full bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(null)}
                      className="rounded-full border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-gray-600">
                      {formatCurrency(service.price)} · {formatDuration(service.duration_minutes)}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            id: service.id,
                            price: String(service.price),
                            durationMinutes: String(service.duration_minutes),
                          })
                        }
                        className="rounded-full border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggle(service)}
                        className="rounded-full border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                      >
                        {service.is_active ? 'Hide' : 'Show'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemove(service)}
                        className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function AvailabilitySection({ workingHours, setWorkingHours, onError, onNotice }) {
  const [form, setForm] = useState({ dayOfWeek: '1', startTime: '09:00', endTime: '18:00' });
  const [saving, setSaving] = useState(false);

  async function handleAdd(event) {
    event.preventDefault();
    onError(null);
    onNotice(null);
    setSaving(true);
    try {
      const created = await addWorkingHour({
        dayOfWeek: Number(form.dayOfWeek),
        startTime: form.startTime,
        endTime: form.endTime,
      });
      setWorkingHours((current) => [...current, created]);
      onNotice('Working hours added.');
    } catch (err) {
      onError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(hour) {
    onError(null);
    onNotice(null);
    try {
      await removeWorkingHour(hour.id);
      setWorkingHours((current) => current.filter((entry) => entry.id !== hour.id));
    } catch (err) {
      onError(err.message);
    }
  }

  async function handleFillWeek() {
    onError(null);
    onNotice(null);
    setSaving(true);
    const busyDays = new Set(workingHours.map((entry) => Number(entry.day_of_week)));
    const days = [1, 2, 3, 4, 5, 6].filter((day) => !busyDays.has(day));

    try {
      const created = [];
      for (const day of days) {
        created.push(await addWorkingHour({ dayOfWeek: day, startTime: '09:00', endTime: '18:00' }));
      }
      setWorkingHours((current) => [...current, ...created]);
      onNotice(created.length ? 'Mon–Sat 09:00–18:00 added.' : 'Weekdays already have working hours.');
    } catch (err) {
      onError(err.message);
      // Keep whatever was created before the failure in the local list.
      const refreshed = await fetchWorkingHours().catch(() => null);
      if (refreshed) setWorkingHours(refreshed);
    } finally {
      setSaving(false);
    }
  }

  const sorted = [...workingHours].sort(
    (a, b) => Number(a.day_of_week) - Number(b.day_of_week) || String(a.start_time).localeCompare(String(b.start_time)),
  );

  const inputClass = 'mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-200';

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-gray-900">Add working hours</h2>
        <p className="mt-1 text-sm text-gray-600">
          Publish the hours you usually work so customers know when to book you.
        </p>

        <form onSubmit={handleAdd} className="mt-5 space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-gray-700">Day</span>
            <select
              value={form.dayOfWeek}
              onChange={(event) => setForm((current) => ({ ...current, dayOfWeek: event.target.value }))}
              className={inputClass}
            >
              {DAY_NAMES.map((day, index) => (
                <option key={day} value={index}>
                  {day}
                </option>
              ))}
            </select>
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Start</span>
              <input
                type="time"
                required
                value={form.startTime}
                onChange={(event) => setForm((current) => ({ ...current, startTime: event.target.value }))}
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">End</span>
              <input
                type="time"
                required
                value={form.endTime}
                onChange={(event) => setForm((current) => ({ ...current, endTime: event.target.value }))}
                className={inputClass}
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Add hours'}
            </button>
            <button
              type="button"
              onClick={handleFillWeek}
              disabled={saving}
              className="rounded-full border border-brand-200 px-5 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 disabled:opacity-50"
            >
              Fill Mon–Sat 9–6
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-gray-900">Published schedule</h2>
        {sorted.length === 0 ? (
          <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-gray-600">
            No working hours yet. Add some so customers know when you are available.
          </p>
        ) : (
          <ul className="mt-5 divide-y divide-gray-100">
            {sorted.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span className="font-medium text-gray-900">{DAY_NAMES[Number(entry.day_of_week)]}</span>
                <span className="text-gray-600">
                  {formatTime(entry.start_time)}–{formatTime(entry.end_time)}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemove(entry)}
                  className="rounded-full border border-red-200 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
