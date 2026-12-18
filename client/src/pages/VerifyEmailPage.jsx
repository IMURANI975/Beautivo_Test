import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { resendVerificationCode, verifyEmail } from '../api/auth.js';

const CODE_LENGTH = 5;
const CODE_LIFETIME_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;

function getTimestamp(value, fallback) {
  const timestamp = value ? new Date(value).getTime() : NaN;
  return Number.isFinite(timestamp) ? timestamp : fallback;
}

function formatCountdown(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const inputs = useRef([]);
  const [email, setEmail] = useState(searchParams.get('email') || location.state?.email || '');
  const [digits, setDigits] = useState(Array(CODE_LENGTH).fill(''));
  const [now, setNow] = useState(() => Date.now());
  const [expiresAt, setExpiresAt] = useState(() => (
    location.state?.emailSent === false
      ? null
      : getTimestamp(location.state?.expiresAt, Date.now() + CODE_LIFETIME_MS)
  ));
  const [resendAvailableAt, setResendAvailableAt] = useState(() => (
    getTimestamp(
      location.state?.resendAvailableAt,
      location.state?.emailSent === false ? Date.now() : Date.now() + RESEND_COOLDOWN_MS,
    )
  ));
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const secondsRemaining = expiresAt ? Math.max(0, Math.ceil((expiresAt - now) / 1000)) : 0;
  const resendSeconds = Math.max(0, Math.ceil((resendAvailableAt - now) / 1000));

  function updateDigits(startIndex, value) {
    const incoming = value.replace(/\D/g, '').slice(0, CODE_LENGTH - startIndex);
    if (!incoming) {
      setDigits((current) => current.map((digit, index) => (index === startIndex ? '' : digit)));
      return;
    }

    setDigits((current) => {
      const next = [...current];
      incoming.split('').forEach((digit, offset) => {
        next[startIndex + offset] = digit;
      });
      return next;
    });
    inputs.current[Math.min(startIndex + incoming.length, CODE_LENGTH - 1)]?.focus();
  }

  function handleInput(event, index) {
    const value = event.target.value;
    if (value.length > 1) {
      updateDigits(index, value);
      return;
    }
    updateDigits(index, value);
    if (value && index < CODE_LENGTH - 1) inputs.current[index + 1]?.focus();
  }

  function handleKeyDown(event, index) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    } else if (event.key === 'ArrowLeft' && index > 0) {
      inputs.current[index - 1]?.focus();
    } else if (event.key === 'ArrowRight' && index < CODE_LENGTH - 1) {
      inputs.current[index + 1]?.focus();
    }
  }

  function handlePaste(event) {
    const pasted = event.clipboardData.getData('text');
    if (!pasted) return;
    event.preventDefault();
    updateDigits(0, pasted);
  }

  async function handleVerify(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await verifyEmail({ email, otp: digits.join('') });
      setVerified(true);
      setSuccess('Your email has been verified. You can now sign in to Beautivo.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setError('');
    setSuccess('');
    setResending(true);
    try {
      await resendVerificationCode({ email });
      setDigits(Array(CODE_LENGTH).fill(''));
      setExpiresAt(Date.now() + CODE_LIFETIME_MS);
      setResendAvailableAt(Date.now() + RESEND_COOLDOWN_MS);
      setSuccess('If an unverified account exists for this address, a new code has been sent.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <section className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm sm:p-10">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-xl font-bold text-brand-700">
          B
        </div>
        <h1 className="mb-3 text-2xl font-semibold text-gray-900">Verify your email address</h1>
        <p className="mb-6 text-sm leading-6 text-gray-600">
          Enter the 5-digit code we sent to <span className="font-semibold text-gray-800">{email || 'your email address'}</span>.
        </p>

        {/* {location.state?.emailSent === false && !verified ? (
          <p className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800" role="status">
            We couldn’t send the code just now. Check your email settings with support or request a new code below.
          </p>
        ) : null} */}
        {error ? <p className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</p> : null}
        {success ? <p className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-800" role="status">{success}</p> : null}

        {!verified ? (
          <>
            <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="verification-email">
              Email address
            </label>
            <input
              id="verification-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mb-5 w-full rounded-xl border border-gray-300 px-4 py-3"
              autoComplete="email"
              required
            />

            <form onSubmit={handleVerify}>
              <fieldset disabled={loading || resending} className="mb-5">
                <legend className="mb-2 text-sm font-medium text-gray-700">5-digit verification code</legend>
                <div className="flex justify-center gap-1.5 sm:gap-3" onPaste={handlePaste}>
                  {digits.map((digit, index) => (
                    <input
                      key={index}
                      ref={(element) => { inputs.current[index] = element; }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={index === 0 ? 'one-time-code' : 'off'}
                      aria-label={`Verification digit ${index + 1}`}
                      value={digit}
                      onChange={(event) => handleInput(event, index)}
                      onKeyDown={(event) => handleKeyDown(event, index)}
                      className="h-12 w-9 flex-none rounded-lg border border-gray-300 text-center text-lg font-semibold text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 sm:h-14 sm:w-12 sm:rounded-xl sm:text-xl"
                    />
                  ))}
                </div>
              </fieldset>

              {expiresAt ? (
                <p className="mb-5 text-sm text-gray-500" aria-live="polite">
                  Code expires in <span className="font-semibold text-gray-700">{formatCountdown(secondsRemaining)}</span>
                </p>
              ) : null}

              <button
                type="submit"
                disabled={loading || resending || !email || digits.join('').length !== CODE_LENGTH}
                className="w-full rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Verifying…' : 'Verify email'}
              </button>
            </form>

            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={handleResend}
                disabled={loading || resending || !email || resendSeconds > 0}
                className="font-semibold text-brand-700 hover:text-brand-600 disabled:cursor-not-allowed disabled:text-gray-400"
              >
                {resending
                  ? 'Sending…'
                  : resendSeconds > 0
                    ? `Resend code in ${formatCountdown(resendSeconds)}`
                    : 'Resend code'}
              </button>
            </div>
          </>
        ) : (
          <Link
            to={`/login?email=${encodeURIComponent(email)}`}
            className="inline-flex w-full justify-center rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white hover:bg-brand-700"
          >
            Continue to sign in
          </Link>
        )}
      </section>
    </div>
  );
}
