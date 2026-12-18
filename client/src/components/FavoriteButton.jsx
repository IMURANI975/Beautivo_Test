import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addFavorite, removeFavorite } from '../api/favorites';
import { useAuth } from '../hooks/useAuth.js';

export default function FavoriteButton({ workerId, isFavorite = false, onChange, compact = false }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function toggleFavorite() {
    if (!user || user.role !== 'customer') {
      if (!user) navigate('/login', { state: { from: window.location.pathname } });
      else setError('Only customer accounts can save favourites.');
      return;
    }

    setBusy(true);
    setError(null);
    try {
      if (isFavorite) await removeFavorite(workerId);
      else await addFavorite(workerId);
      onChange?.(!isFavorite);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-center">
      <button
        type="button"
        onClick={toggleFavorite}
        disabled={busy}
        aria-label={isFavorite ? 'Remove from favourite barbers' : 'Add to favourite barbers'}
        aria-pressed={isFavorite}
        className={`inline-flex items-center justify-center rounded-full border border-brand-100 bg-white text-brand-600 shadow-sm transition hover:bg-brand-50 focus:outline-none focus:ring-2 focus:ring-brand-300 disabled:opacity-50 ${
          compact ? 'h-9 w-9' : 'h-11 w-11'
        }`}
      >
        <svg viewBox="0 0 24 24" className={compact ? 'h-4 w-4' : 'h-5 w-5'} fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
        </svg>
      </button>
      {error ? <span role="alert" className="mt-1 max-w-36 text-center text-xs text-red-600">{error}</span> : null}
    </span>
  );
}
