export default function VerifiedWorkerBadge({ className = '' }) {
  return (
    <span
      className={`inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white ring-2 ring-white ${className}`}
      title="Verified Beautivo Worker"
      aria-label="Verified Beautivo Worker"
    >
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <path d="m5 10 3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
