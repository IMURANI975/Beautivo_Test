import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { subscribeToNewsletter } from '../api/newsletter';
import { useAuth } from '../hooks/useAuth.js';
import {
  ArrowUpIcon,
  CheckIcon,
  ClockIcon,
  CreditCardIcon,
  FacebookIcon,
  InstagramIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
  TikTokIcon,
  XIcon,
} from './Icons';

const MARKETPLACE_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/discover', label: 'Discover professionals' },
  { to: '/discover?categoryId=1', label: 'Hair & styling' },
  { to: '/discover?categoryId=2', label: 'Nails' },
  { to: '/discover?categoryId=3', label: 'Skincare & beauty' },
  { to: '/dashboard', label: 'My bookings' },
];

const PROFESSIONAL_LINKS = [
  { to: '/register', label: 'Join as a professional' },
  { to: '/dashboard', label: 'Professional dashboard' },
  { to: '/help', label: 'Help for professionals' },
  { to: '/about', label: 'Why Beautivo' },
];

const COMPANY_LINKS = [
  { to: '/about', label: 'About us' },
  { to: '/help', label: 'Help center' },
  { to: '/privacy', label: 'Privacy policy' },
  { to: '/terms', label: 'Terms of service' },
];

const SOCIAL_LINKS = [
  { href: 'https://instagram.com/beautivo', label: 'Beautivo on Instagram', Icon: InstagramIcon },
  { href: 'https://facebook.com/beautivo', label: 'Beautivo on Facebook', Icon: FacebookIcon },
  { href: 'https://tiktok.com/@beautivo', label: 'Beautivo on TikTok', Icon: TikTokIcon },
  { href: 'https://x.com/beautivo', label: 'Beautivo on X', Icon: XIcon },
];

const TRUST_POINTS = [
  { Icon: ShieldCheckIcon, label: 'Every professional is verified' },
  { Icon: CreditCardIcon, label: 'Transparent, upfront pricing' },
  { Icon: StarIcon, label: 'Reviews from real bookings' },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function FooterLink({ to, children }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1.5 rounded text-sm text-brand-100/75 transition hover:text-white focus:outline-none focus-visible:text-white focus-visible:underline"
    >
      <span className="text-brand-300/60 transition group-hover:text-brand-200" aria-hidden="true">
        ›
      </span>
      {children}
    </Link>
  );
}

function FooterColumn({ title, links }) {
  return (
    <div>
      <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-white">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.label} className="group">
            <FooterLink to={link.to}>{link.label}</FooterLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const { user } = useAuth();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [showTopButton, setShowTopButton] = useState(false);

  useEffect(() => {
    function onScroll() {
      setShowTopButton(window.scrollY > 400);
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  async function handleSubscribe(event) {
    event.preventDefault();
    const trimmedEmail = email.trim();

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }

    setStatus('loading');
    setMessage('');

    try {
      const result = await subscribeToNewsletter(trimmedEmail);
      setStatus('success');
      setMessage(
        result.alreadySubscribed
          ? 'You are already on the list — we will be in touch soon.'
          : 'You are on the list! We will let you know when Beautivo launches near you.'
      );
      setEmail('');
    } catch (err) {
      setStatus('error');
      setMessage(err.message || 'We could not subscribe you right now. Please try again.');
    }
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const year = new Date().getFullYear();

  return (
    <footer className="bg-brand-900 text-brand-100">
      <div className="h-1 w-full bg-gradient-to-r from-brand-300 via-brand-500 to-brand-700" />

      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-700 text-lg font-bold text-white shadow-lg shadow-brand-950/40">
                B
              </span>
              <span>
                <span className="block text-xl font-semibold tracking-tight text-white">Beautivo</span>
                <span className="block text-[0.65rem] font-medium uppercase tracking-[0.22em] text-brand-200/70">
                  Beauty marketplace
                </span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-brand-100/75">
              Salon and home beauty, booked your way. Find trusted stylists, nail artists and skincare
              specialists near you — or let them come to you.
            </p>

            <ul className="mt-6 space-y-2.5">
              {TRUST_POINTS.map(({ Icon, label }) => (
                <li key={label} className="flex items-center gap-2.5 text-sm text-brand-100/80">
                  <Icon className="h-4 w-4 shrink-0 text-brand-300" />
                  {label}
                </li>
              ))}
            </ul>

            <div className="mt-7 flex items-center gap-2.5">
              {SOCIAL_LINKS.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-brand-100 transition hover:-translate-y-0.5 hover:bg-brand-500 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          <div className="lg:col-span-2">
            <FooterColumn
              title="Marketplace"
              links={
                user
                  ? MARKETPLACE_LINKS
                  : [...MARKETPLACE_LINKS.slice(0, 5), { to: '/login', label: 'Sign in' }]
              }
            />
          </div>

          <div className="lg:col-span-2">
            <FooterColumn title="For professionals" links={PROFESSIONAL_LINKS} />
          </div>

          <div className="lg:col-span-2">
            <FooterColumn title="Company" links={COMPANY_LINKS} />
          </div>

          {/* Contact */}
          <div className="lg:col-span-2">
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-white">Get in touch</h2>
            <ul className="mt-4 space-y-3 text-sm text-brand-100/75">
              <li>
                <a
                  href="mailto:hello@beautivo.com"
                  className="group flex items-start gap-2.5 transition hover:text-white"
                >
                  <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
                  <span>
                    <span className="block text-brand-100/50">Email us</span>
                    <span className="text-brand-100">hello@beautivo.com</span>
                  </span>
                </a>
              </li>
              <li>
                <a
                  href="tel:+15550102020"
                  className="group flex items-start gap-2.5 transition hover:text-white"
                >
                  <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
                  <span>
                    <span className="block text-brand-100/50">Call us</span>
                    <span className="text-brand-100">+1 (555) 010-2020</span>
                  </span>
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
                <span>
                  <span className="block text-brand-100/50">Where we work</span>
                  <span className="text-brand-100">Salons &amp; home visits, city by city</span>
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
                <span>
                  <span className="block text-brand-100/50">Support hours</span>
                  <span className="text-brand-100">Every day, 9:00 – 21:00</span>
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Newsletter */}
        <div className="mt-14 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm sm:p-8">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-center lg:gap-10">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-brand-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-brand-200">
                <SparklesIcon className="h-3.5 w-3.5" />
                Newsletter
              </span>
              <h2 className="mt-4 text-2xl font-semibold text-white">
                Be first to know when Beautivo lands in your city
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-brand-100/75">
                Launch updates, new services and seasonal offers. One email a month, unsubscribe
                whenever you like.
              </p>
            </div>

            <form onSubmit={handleSubscribe} noValidate>
              <div className="flex flex-col gap-3 sm:flex-row">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  aria-describedby="newsletter-status"
                  className="w-full rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm text-white placeholder:text-brand-200/50 transition focus:border-brand-300 focus:outline-none focus:ring-2 focus:ring-brand-300/50"
                />
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="shrink-0 rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-800 transition hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === 'loading' ? 'Subscribing…' : 'Subscribe'}
                </button>
              </div>

              <p
                id="newsletter-status"
                role="status"
                aria-live="polite"
                className={`mt-3 flex items-center gap-2 text-sm ${
                  status === 'error' ? 'text-red-300' : 'text-brand-100/80'
                }`}
              >
                {status === 'success' ? <CheckIcon className="h-4 w-4 shrink-0" /> : null}
                {message}
              </p>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10 bg-brand-950/40">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-6 text-center text-sm text-brand-100/60 sm:flex-row sm:justify-between sm:text-left">
          <p>
            © {year} Beautivo. All rights reserved. Made with{' '}
            <span aria-hidden="true">💖</span> for beauty lovers.
          </p>

          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <li>
              <Link to="/privacy" className="transition hover:text-white">
                Privacy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="transition hover:text-white">
                Terms
              </Link>
            </li>
            <li>
              <Link to="/help" className="transition hover:text-white">
                Help
              </Link>
            </li>
            <li>
              <a href="mailto:hello@beautivo.com" className="transition hover:text-white">
                Contact
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Back to top */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Back to top"
        className={`fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg shadow-brand-950/40 transition hover:bg-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 ${
          showTopButton ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        <ArrowUpIcon className="h-5 w-5" />
      </button>
    </footer>
  );
}
