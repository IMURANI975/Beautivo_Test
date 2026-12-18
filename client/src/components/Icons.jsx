/**
 * Inline SVG icon set used across the footer.
 * They inherit `currentColor` so they can be tinted with Tailwind text-* utilities.
 */

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export function InstagramIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...base}>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.6" cy="6.4" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FacebookIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.45 2.89h-2.33v6.99A10 10 0 0 0 22 12Z"
      />
    </svg>
  );
}

export function XIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M17.53 3h3.04l-6.64 7.59L21.75 21h-5.98l-4.7-6.14L5.7 21H2.66l7.1-8.12L2.25 3h6.13l4.25 5.62L17.53 3Zm-1.07 16.17h1.68L7.62 4.74H5.82l10.64 14.43Z"
      />
    </svg>
  );
}

export function TikTokIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M12.53 2C13.2 3.66 14.4 4.83 16 5.35v3.02c-1.22-.05-2.4-.44-3.47-1.13v6.2a5.5 5.5 0 1 1-5.5-5.5c.28 0 .55.02.82.06v3.1a2.42 2.42 0 1 0 1.66 2.31V2h3.02Z"
      />
    </svg>
  );
}

export function ShieldCheckIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...base}>
      <path d="M12 2.6 4.8 5.4v5.9c0 4.5 3 8.2 7.2 9.8 4.2-1.6 7.2-5.3 7.2-9.8V5.4L12 2.6Z" />
      <path d="m9 11.8 2.2 2.2 4-4.3" />
    </svg>
  );
}

export function SparklesIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...base}>
      <path d="M11 3.2 12.5 7.6 16.9 9.1 12.5 10.6 11 15 9.5 10.6 5.1 9.1 9.5 7.6 11 3.2Z" />
      <path d="m18 14 .9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9.9-2.3Z" />
    </svg>
  );
}

export function CreditCardIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...base}>
      <rect x="2.5" y="5" width="19" height="14" rx="2.6" />
      <path d="M2.5 9.8h19" />
      <path d="M6 15h3.5" />
    </svg>
  );
}

export function StarIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"
      />
    </svg>
  );
}

export function ArrowUpIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...base}>
      <path d="M12 19.5V5" />
      <path d="m5.5 11.5 6.5-6.5 6.5 6.5" />
    </svg>
  );
}

export function MailIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...base}>
      <rect x="2.5" y="4.8" width="19" height="14.4" rx="2.6" />
      <path d="m3.4 7 8.6 5.6L20.6 7" />
    </svg>
  );
}

export function PhoneIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...base}>
      <path d="M6.4 3.5h2.8l1.5 3.9-2 1.4a12.4 12.4 0 0 0 6.1 6.1l1.4-2 3.9 1.5v2.8a2.2 2.2 0 0 1-2.4 2.2A16.6 16.6 0 0 1 4.2 5.9a2.2 2.2 0 0 1 2.2-2.4Z" />
    </svg>
  );
}

export function MapPinIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...base}>
      <path d="M12 21.2s7-5.7 7-11.2a7 7 0 1 0-14 0c0 5.5 7 11.2 7 11.2Z" />
      <circle cx="12" cy="10" r="2.6" />
    </svg>
  );
}

export function ClockIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...base}>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 7.2V12l3.4 2" />
    </svg>
  );
}

export function CheckIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...base}>
      <path d="m5 12.6 4.6 4.6L19 7.4" />
    </svg>
  );
}
