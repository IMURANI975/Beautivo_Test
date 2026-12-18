import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createWorkerProfile, fetchMyWorkerProfile } from '../api/workers';
import WorkerProfileForm from '../components/WorkerProfileForm';
import { useAuth } from '../hooks/useAuth.js';

export default function WorkerSetupPage() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    fetchMyWorkerProfile()
      .then(() => {
        if (active) navigate('/worker/profile', { replace: true });
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 404) {
          setChecking(false);
        } else {
          setError(err.message);
          setChecking(false);
        }
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  async function handleCreate(payload) {
    setSaving(true);
    setError(null);
    try {
      await createWorkerProfile(payload);
      // The profile now exists even if refreshing the cached user fails; don't
      // trap the worker on a setup form that would 409 on retry.
      try {
        await refreshUser();
      } catch {
        // The next /auth/me validation will pick up the workerProfileId.
      }
      navigate('/worker/profile?tab=services', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (checking) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <p className="text-gray-500">Checking your profile…</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Worker setup</p>
        <h1 className="mt-1 text-3xl font-bold text-gray-900">Create your professional profile</h1>
        <p className="mt-2 text-gray-600">
          Customers will see this on the discover page. You can add services and working hours right after.
        </p>
      </div>

      <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <WorkerProfileForm
          onSubmit={handleCreate}
          submitLabel="Create profile"
          busy={saving}
          error={error}
        />
      </div>
    </div>
  );
}
