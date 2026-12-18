import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import FavoriteButton from '../components/FavoriteButton';
import { fetchMyFavorites } from '../api/favorites';
import WorkerAvatar from '../components/WorkerAvatar';
import VerifiedWorkerBadge from '../components/VerifiedWorkerBadge';

function getWorkerName(worker) {
  return worker.salon_name || [worker.first_name, worker.last_name].filter(Boolean).join(' ') || 'Beauty professional';
}

export default function FavoriteBarbersPage() {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    fetchMyFavorites()
      .then((data) => {
        if (active) setWorkers(data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function updateFavorite(workerId, isFavorite) {
    if (!isFavorite) setWorkers((current) => current.filter((worker) => worker.id !== workerId));
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Customer dashboard</p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">My Favourite Barbers</h1>
          <p className="mt-2 text-gray-600">Your saved professionals, ready for your next appointment.</p>
        </div>
        <Link to="/discover" className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
          Discover professionals
        </Link>
      </div>

      {error ? <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</p> : null}
      {loading ? <p role="status" className="text-gray-500">Loading your favourites…</p> : null}
      {!loading && !error && workers.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-brand-200 bg-white p-10 text-center">
          <p className="text-lg font-semibold text-gray-900">No favourites saved yet</p>
          <p className="mt-2 text-sm text-gray-600">Use the heart on a professional profile to save them here.</p>
          <Link to="/discover" className="mt-5 inline-flex rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
            Browse professionals
          </Link>
        </section>
      ) : null}

      {!loading && workers.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {workers.map((worker) => {
            const name = getWorkerName(worker);
            const location = [worker.location_city, worker.location_state, worker.location_country].filter(Boolean).join(', ');
            return (
              <article key={worker.id} className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
                <div className="relative aspect-[4/3] bg-brand-50">
                  <div className="flex h-full items-center justify-center">
                    <WorkerAvatar worker={worker} size="3xl" />
                  </div>
                  <div className="absolute right-4 top-4">
                    <FavoriteButton
                      workerId={worker.id}
                      isFavorite
                      compact
                      onChange={(isFavorite) => updateFavorite(worker.id, isFavorite)}
                    />
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold text-gray-900">{name}</h2>
                    {worker.approval_status === 'APPROVED' || worker.is_verified ? <VerifiedWorkerBadge /> : null}
                  </div>
                  <p className="mt-1 text-sm text-gray-500">{location || 'Location not provided'}</p>
                  <p className="mt-3 text-sm text-amber-600">
                    <span aria-label={`${worker.average_rating} out of 5 stars`}>★</span>
                    <span className="ml-1 font-semibold text-gray-900">{Number(worker.average_rating).toFixed(1)}</span>
                    <span className="ml-1 text-gray-500">({worker.review_count} reviews)</span>
                  </p>
                  <Link
                    to={`/professionals/${worker.id}`}
                    className="mt-4 inline-flex w-full justify-center rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
                  >
                    Book this professional
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
