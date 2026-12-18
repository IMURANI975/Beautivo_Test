import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchWorkers, fetchCategories } from '../api/workers';
import { fetchMyFavoriteIds } from '../api/favorites';
import { formatCurrency } from '../utils/format.js';
import { useAuth } from '../hooks/useAuth.js';
import FavoriteButton from '../components/FavoriteButton';
import WorkerAvatar from '../components/WorkerAvatar';
import VerifiedWorkerBadge from '../components/VerifiedWorkerBadge';

const PAGE_SIZE = 12;

export default function WorkerSearchPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('query') || '');
  const [city, setCity] = useState(() => searchParams.get('city') || '');
  const [categoryId, setCategoryId] = useState(() => searchParams.get('categoryId') || '');
  const [page, setPage] = useState(1);
  const [workers, setWorkers] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(() => new Set());
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch((err) => setError(err.message));
  }, []);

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
          setFavoriteIds(new Set(ids));
          setError(null);
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        const results = await fetchWorkers({
          query: query || undefined,
          city: city || undefined,
          categoryId: categoryId || undefined,
          page,
          limit: PAGE_SIZE,
        });
        if (!controller.signal.aborted) {
          setWorkers(results);
          setHasSearched(true);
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
    }, 350);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [query, city, categoryId, page]);

  function resetToFirstPage(setter) {
    return (event) => {
      setter(event.target.value);
      setPage(1);
    };
  }

  const canGoPrevious = page > 1 && !loading;
  const canGoNext = workers.length === PAGE_SIZE && !loading;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-3">Discover Beauty Professionals</h1>
        <p className="text-gray-600">Search by name, location, or service category.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <input
          className="border border-gray-300 rounded-lg px-4 py-3"
          placeholder="Search by name or service"
          value={query}
          onChange={resetToFirstPage(setQuery)}
          aria-label="Search by name or service"
        />
        <input
          className="border border-gray-300 rounded-lg px-4 py-3"
          placeholder="City"
          value={city}
          onChange={resetToFirstPage(setCity)}
          aria-label="City"
        />
        <select
          className="border border-gray-300 rounded-lg px-4 py-3"
          value={categoryId}
          onChange={resetToFirstPage(setCategoryId)}
          aria-label="Category"
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">{error}</div>
      )}

      {loading ? (
        <p className="text-gray-500">Searching…</p>
      ) : workers.length > 0 ? (
        <>
          <div className="space-y-4">
            {workers.map((worker) => (
              <article
                key={worker.id}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <WorkerAvatar worker={worker} size="lg" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-semibold text-gray-900">
                          {worker.salon_name || `${worker.first_name} ${worker.last_name}`}
                        </h2>
                        {worker.approval_status === 'APPROVED' || worker.is_verified ? <VerifiedWorkerBadge /> : null}
                        {worker.allows_home_service ? (
                          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700 ring-1 ring-brand-200">
                            Home service
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-sm text-gray-600">{worker.bio || 'No bio available yet.'}</p>
                      {Number(worker.review_count) > 0 ? (
                        <p className="mt-2 text-sm text-amber-600">
                          ★ <span className="font-semibold text-gray-900">{Number(worker.average_rating).toFixed(1)}</span>
                          <span className="ml-1 text-gray-500">({worker.review_count} reviews)</span>
                        </p>
                      ) : null}
                      <p className="mt-2 text-sm text-gray-500">
                        {[worker.location_city, worker.location_state].filter(Boolean).join(', ') ||
                          'Location not provided'}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
                    <FavoriteButton
                      workerId={worker.id}
                      isFavorite={user?.role === 'customer' && favoriteIds.has(worker.id)}
                      compact
                      onChange={(isFavorite) => {
                        setFavoriteIds((current) => {
                          const next = new Set(current);
                          if (isFavorite) next.add(worker.id);
                          else next.delete(worker.id);
                          return next;
                        });
                      }}
                    />
                    <p className="text-sm text-gray-500">Services: {worker.service_names || 'N/A'}</p>
                    <p className="text-lg font-semibold text-brand-700">
                      {worker.min_price != null ? `From ${formatCurrency(worker.min_price)}` : 'Ask for pricing'}
                    </p>
                    <Link
                      to={`/professionals/${worker.id}`}
                      className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
                    >
                      Choose professional
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={!canGoPrevious}
              className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm text-gray-500">Page {page}</span>
            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              disabled={!canGoNext}
              className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </>
      ) : (
        <p className="text-gray-500">
          {hasSearched ? 'No professionals match your search.' : 'Start typing to find nearby workers.'}
        </p>
      )}
    </div>
  );
}
