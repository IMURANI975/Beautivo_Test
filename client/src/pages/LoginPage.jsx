import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const auth = useAuth();
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [verificationRequired, setVerificationRequired] = useState(false);
  const [loading, setLoading] = useState(false);

  // Set by ProtectedRoute (or the booking form) when a signed-out user
  // tries to reach a page that needs an account.
  const redirectTo = location.state?.from || '/dashboard';

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setVerificationRequired(false);

    try {
      await auth.login({ email, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
      setVerificationRequired(err.code === 'EMAIL_VERIFICATION_REQUIRED');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-gray-900 mb-4">Sign in to Beautivo</h1>
        {location.state?.from ? (
          <p className="mb-4 rounded-lg bg-brand-50 p-3 text-sm text-brand-700 ring-1 ring-brand-200">
            Please sign in to continue.
          </p>
        ) : null}
        {error && <div className="mb-4 rounded-lg bg-red-50 p-4 text-red-700">{error}</div>}
        {verificationRequired ? (
          <Link
            to={`/verify-email?email=${encodeURIComponent(email)}`}
            className="mb-4 inline-block font-semibold text-brand-700 hover:text-brand-600"
          >
            Verify your email address
          </Link>
        ) : null}
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm text-gray-700">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-xl border border-gray-300 px-4 py-3"
              required
            />
          </label>
          <label className="block">
            <span className="text-sm text-gray-700">Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-xl border border-gray-300 px-4 py-3"
              required
              minLength={8}
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-brand-600 px-4 py-3 text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-gray-600">
          New to Beautivo?{' '}
          <Link to="/register" className="font-semibold text-brand-700 hover:text-brand-600">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
