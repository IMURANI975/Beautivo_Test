import { useState } from 'react';

function toFormState(profile = {}) {
  return {
    salonName: profile.salon_name || '',
    bio: profile.bio || '',
    locationAddress: profile.location_address || '',
    locationCity: profile.location_city || '',
    locationState: profile.location_state || '',
    locationCountry: profile.location_country || '',
    allowsHomeService: Boolean(profile.allows_home_service),
    homeServiceFee: profile.home_service_fee != null ? String(profile.home_service_fee) : '0',
  };
}

export default function WorkerProfileForm({
  initialProfile,
  onSubmit,
  submitLabel = 'Save profile',
  busy = false,
  error = null,
}) {
  const [form, setForm] = useState(() => toFormState(initialProfile));
  const [localError, setLocalError] = useState(null);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setLocalError(null);

    if (!form.salonName.trim() && !form.bio.trim()) {
      setLocalError('Add a salon name or a short bio so customers know who you are.');
      return;
    }

    onSubmit({
      salonName: form.salonName.trim() || undefined,
      bio: form.bio.trim() || undefined,
      locationAddress: form.locationAddress.trim() || undefined,
      locationCity: form.locationCity.trim() || undefined,
      locationState: form.locationState.trim() || undefined,
      locationCountry: form.locationCountry.trim() || undefined,
      allowsHomeService: form.allowsHomeService,
      homeServiceFee: Number(form.homeServiceFee || 0),
    });
  }

  const inputClass = 'mt-1 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-200';

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {(localError || error) && (
        <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200">
          {localError || error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-gray-700">Salon or business name</span>
          <input
            value={form.salonName}
            onChange={(event) => update('salonName', event.target.value)}
            placeholder="e.g. Amina Braid Bar"
            className={inputClass}
          />
        </label>
      </div>

      <label className="block">
        <span className="text-sm font-medium text-gray-700">Bio</span>
        <textarea
          rows={4}
          value={form.bio}
          onChange={(event) => update('bio', event.target.value)}
          placeholder="Tell customers about your experience, specialties and style."
          className={inputClass}
        />
      </label>

      <fieldset className="rounded-2xl border border-gray-200 p-4">
        <legend className="px-1 text-sm font-semibold text-gray-700">Location</legend>
        <div className="mt-2 grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="text-sm text-gray-600">Address</span>
            <input
              value={form.locationAddress}
              onChange={(event) => update('locationAddress', event.target.value)}
              placeholder="12 Moi Avenue"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-sm text-gray-600">City</span>
            <input
              value={form.locationCity}
              onChange={(event) => update('locationCity', event.target.value)}
              placeholder="Nairobi"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-sm text-gray-600">State / County</span>
            <input
              value={form.locationState}
              onChange={(event) => update('locationState', event.target.value)}
              placeholder="Nairobi"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-sm text-gray-600">Country</span>
            <input
              value={form.locationCountry}
              onChange={(event) => update('locationCountry', event.target.value)}
              placeholder="Kenya"
              className={inputClass}
            />
          </label>
        </div>
      </fieldset>

      <fieldset className="rounded-2xl border border-gray-200 p-4">
        <legend className="px-1 text-sm font-semibold text-gray-700">Home service</legend>
        <label className="mt-2 flex items-center gap-3 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={form.allowsHomeService}
            onChange={(event) => update('allowsHomeService', event.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-400"
          />
          I travel to customers for home appointments
        </label>
        {form.allowsHomeService ? (
          <label className="mt-4 block max-w-xs">
            <span className="text-sm text-gray-600">Call-out fee (RWF)</span>
            <input
              type="number"
              min="0"
              step="1"
              value={form.homeServiceFee}
              onChange={(event) => update('homeServiceFee', event.target.value)}
              className={inputClass}
            />
          </label>
        ) : null}
      </fieldset>

      <button
        type="submit"
        disabled={busy}
        className="rounded-full bg-brand-600 px-6 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
      >
        {busy ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}
