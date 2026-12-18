import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchCategories, fetchWorkers } from '../api/workers';
import { fetchMyFavoriteIds } from '../api/favorites';
import FavoriteButton from '../components/FavoriteButton';
import { useAuth } from '../hooks/useAuth.js';
import { formatCurrency } from '../utils/format.js';
import WorkerAvatar from '../components/WorkerAvatar';
import VerifiedWorkerBadge from '../components/VerifiedWorkerBadge';

const CATEGORY_EMOJI = {
  hair: '💇',
  nails: '💅',
  skin: '✨',
};

const CATEGORY_IMAGES = {
  hair: '/images/category-hair.jpg',
  nails: '/images/category-nails.jpg',
  skin: '/images/category-skin.jpg',
};

const STEPS = [
  {
    title: 'Discover',
    body: 'Browse verified salon and home-service professionals near you, filtered by service, city, and price.',
    icon: '🔍',
    image: '/images/step-discover.jpg',
    alt: 'Beauty portrait with colourful makeup in natural light',
  },
  {
    title: 'Book',
    body: 'Pick a time that works for you. Request a home visit or reserve a chair at the salon.',
    icon: '📅',
    image: '/images/step-book.jpg',
    alt: 'Makeup products arranged for an appointment',
  },
  {
    title: 'Enjoy',
    body: 'Sit back and get pampered. Leave a review to help the next client find their perfect match.',
    icon: '💖',
    image: '/images/step-enjoy.jpg',
    alt: 'Client smiling with freshly styled hair',
  },
];

const FEATURES = [
  {
    title: 'Verified professionals',
    body: 'Every profile is reviewed before it goes live, so you book with confidence.',
    icon: '🛡️',
  },
  {
    title: 'Home or salon',
    body: 'Choose a stylist who comes to you, or visit their studio — whatever suits your day.',
    icon: '🏠',
  },
  {
    title: 'Transparent pricing',
    body: 'See service prices upfront. No hidden fees, no surprises at checkout.',
    icon: '💳',
  },
  {
    title: 'Real reviews',
    body: 'Ratings and reviews come from completed bookings, not anonymous posts.',
    icon: '⭐',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'I booked a last-minute blowout before a wedding and my stylist showed up right on time. Beautiful work.',
    name: 'Amara N.',
    role: 'Customer',
    avatar: '/images/avatars/amara.jpg',
  },
  {
    quote:
      'The home-service option is a game changer. I get my nails done while the kids nap.',
    name: 'Priya S.',
    role: 'Customer',
    avatar: '/images/avatars/priya.jpg',
  },
  {
    quote:
      'I filled my weekday gaps within a month. The booking requests just come to me.',
    name: 'Daniel K.',
    role: 'Stylist',
    avatar: '/images/avatars/daniel.jpg',
  },
];

function categoryEmoji(slug) {
  return CATEGORY_EMOJI[slug] || '💫';
}

function WorkerCard({ worker, isFavorite, onFavoriteChange }) {
  const name = worker.salon_name || `${worker.first_name} ${worker.last_name}`;
  const location = [worker.location_city, worker.location_state].filter(Boolean).join(', ');
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg">
      <div className="flex h-28 items-center justify-center bg-gradient-to-br from-[#F8D7E3] to-white">
        <WorkerAvatar worker={worker} size="2xl" />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <WorkerAvatar worker={worker} size="lg" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-900">{name}</h3>
                {worker.approval_status === 'APPROVED' || worker.is_verified ? <VerifiedWorkerBadge /> : null}
              </div>
              <p className="text-sm text-gray-500">{location || 'Location not provided'}</p>
            </div>
          </div>
          <FavoriteButton workerId={worker.id} isFavorite={isFavorite} compact onChange={onFavoriteChange} />
        </div>

        <p className="mt-4 line-clamp-2 text-sm text-gray-600">
          {worker.bio || 'This professional has not added a bio yet.'}
        </p>
        <p className="mt-3 text-sm text-gray-500">{worker.service_names || 'Services coming soon'}</p>
        {Number(worker.review_count) > 0 ? (
          <p className="mt-2 text-sm text-amber-600">
            ★ <span className="font-semibold text-gray-900">{Number(worker.average_rating).toFixed(1)}</span>
            <span className="ml-1 text-gray-500">({worker.review_count} reviews)</span>
          </p>
        ) : null}

        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
          <span className="text-sm text-gray-500">
            {worker.allows_home_service ? 'Home service available' : 'Salon visits'}
          </span>
          <span className="text-lg font-semibold text-brand-700">
            {worker.min_price != null ? `From ${formatCurrency(worker.min_price)}` : 'Ask for pricing'}
          </span>
        </div>

        <Link
          to={`/professionals/${worker.id}`}
          className="mt-4 rounded-full bg-brand-600 px-5 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Choose professional
        </Link>
      </div>
    </article>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(() => new Set());
  const [favoriteError, setFavoriteError] = useState(null);
  const [loadingWorkers, setLoadingWorkers] = useState(true);

  useEffect(() => {
    let active = true;

    fetchCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch(() => {
        if (active) setCategories([]);
      });

    fetchWorkers({ limit: 6 })
      .then((data) => {
        if (active) setWorkers(data);
      })
      .catch(() => {
        if (active) setWorkers([]);
      })
      .finally(() => {
        if (active) setLoadingWorkers(false);
      });

    return () => {
      active = false;
    };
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
          setFavoriteError(null);
        }
      })
      .catch((requestError) => {
        if (active) setFavoriteError(requestError.message);
      });
    return () => {
      active = false;
    };
  }, [user]);

  function handleSearch(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('query', searchTerm.trim());
    const queryString = params.toString();
    navigate(queryString ? `/discover?${queryString}` : '/discover');
  }

  return (
    <div>
      {/* ---------------------------------------------------------------- Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-brand-100 to-brand-200">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-300/30 blur-2xl" />
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-white/50 blur-2xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:py-20 lg:grid-cols-2 lg:gap-8 lg:py-24">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-1 text-sm font-medium text-brand-700 ring-1 ring-brand-200">
              ✨ Salon &amp; home beauty, on your schedule
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-tight text-gray-900 sm:text-5xl lg:text-6xl">
              Beauty professionals, booked your way
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-gray-700">
              Discover trusted stylists, nail artists, and skincare specialists. Book a chair at the
              salon or have them come to you — in just a few taps.
            </p>

            <form onSubmit={handleSearch} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <label className="sr-only" htmlFor="home-search">
                Search services or professionals
              </label>
              <input
                id="home-search"
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Try “braids”, “gel manicure”, or a stylist name"
                className="w-full rounded-full border border-brand-200 bg-white px-6 py-4 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-4 focus:ring-brand-200"
              />
              <button
                type="submit"
                className="rounded-full bg-brand-600 px-8 py-4 font-semibold text-white transition hover:bg-brand-700"
              >
                Search
              </button>
            </form>

            <div className="mt-6 flex flex-wrap gap-3 text-sm">
              <Link
                to={user ? '/dashboard' : '/register'}
                className="rounded-full bg-white px-5 py-2 font-medium text-brand-700 shadow-sm ring-1 ring-brand-200 transition hover:bg-brand-50"
              >
                {user ? 'Go to dashboard' : 'Create a free account'}
              </Link>
              <Link
                to="/discover"
                className="rounded-full border border-brand-300 px-5 py-2 font-medium text-gray-700 transition hover:bg-white/60"
              >
                Browse all professionals
              </Link>
            </div>

            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
              {[
                { value: '2,400+', label: 'Bookings completed' },
                { value: '4.9★', label: 'Average client rating' },
                { value: '100%', label: 'Verified professionals' },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd>
                    <span className="block text-2xl font-bold text-gray-900">{stat.value}</span>
                    <span className="text-sm text-gray-600">{stat.label}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Hero collage */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-brand-400/40 to-brand-200/40 blur-2xl" />
            <div className="relative overflow-hidden rounded-[2rem] shadow-2xl shadow-brand-900/20 ring-1 ring-white/60">
              <img
                src="/images/hero-salon.jpg"
                alt="A stylist trimming a client's hair with a comb and scissors"
                width="900"
                height="1125"
                fetchPriority="high"
                decoding="async"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>

            <div className="absolute -left-4 bottom-10 flex items-center gap-3 rounded-2xl bg-white/95 p-3 pr-5 shadow-xl ring-1 ring-brand-100 backdrop-blur sm:-left-8">
              <img
                src="/images/hero-nails.jpg"
                alt=""
                width="56"
                height="56"
                decoding="async"
                className="h-14 w-14 rounded-xl object-cover"
              />
              <div>
                <p className="text-sm font-semibold text-gray-900">Gel manicure</p>
                <p className="text-xs text-gray-500">45 min · from {formatCurrency(56000)}</p>
              </div>
            </div>

            <div className="absolute -right-3 -top-4 flex items-center gap-2 rounded-2xl bg-white/95 px-4 py-3 shadow-xl ring-1 ring-brand-100 backdrop-blur sm:-right-6">
              <span className="text-brand-500" aria-hidden="true">
                ★★★★★
              </span>
              <span className="text-sm font-semibold text-gray-900">4.9</span>
              <span className="text-xs text-gray-500">from 1.2k reviews</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- Categories */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">Browse by category</h2>
            <p className="mt-2 text-gray-600">Pick a service and we will show you who is available.</p>
          </div>
          <Link to="/discover" className="text-sm font-semibold text-brand-700 hover:text-brand-600">
            View all →
          </Link>
        </div>

        {categories.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/discover?categoryId=${category.id}`}
                className="group overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-brand-500 hover:shadow-lg"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-brand-50">
                  <img
                    src={CATEGORY_IMAGES[category.slug] || '/images/category-hair.jpg'}
                    alt={`${category.name} professionals`}
                    loading="lazy"
                    decoding="async"
                    width="900"
                    height="675"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                  <span className="absolute left-4 top-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/90 text-xl shadow-sm backdrop-blur">
                    {categoryEmoji(category.slug)}
                  </span>
                  <h3 className="absolute bottom-4 left-4 text-xl font-semibold text-white drop-shadow">
                    {category.name}
                  </h3>
                </div>
                <p className="p-6 text-sm text-gray-600">
                  {category.description || `Find ${category.name.toLowerCase()} professionals near you.`}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500">
            Categories are loading. You can still browse all professionals.
          </div>
        )}
      </section>

      {/* ---------------------------------------------------- Popular pros */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">Popular professionals</h2>
              <p className="mt-2 text-gray-600">Top-rated talent ready to take your booking.</p>
            </div>
            <Link to="/discover" className="text-sm font-semibold text-brand-700 hover:text-brand-600">
              See everyone →
            </Link>
          </div>

          {loadingWorkers ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((key) => (
                <div key={key} className="h-72 animate-pulse rounded-3xl border border-gray-200 bg-gray-50" />
              ))}
            </div>
          ) : workers.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {workers.map((worker) => (
                <WorkerCard
                  key={worker.id}
                  worker={worker}
                  isFavorite={user?.role === 'customer' && favoriteIds.has(worker.id)}
                  onFavoriteChange={(isFavorite) => {
                    setFavoriteIds((current) => {
                      const next = new Set(current);
                      if (isFavorite) next.add(worker.id);
                      else next.delete(worker.id);
                      return next;
                    });
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-gray-200 bg-slate-50 p-10 text-center">
              <p className="text-lg font-semibold text-gray-900">We are onboarding professionals now</p>
              <p className="mx-auto mt-2 max-w-xl text-gray-600">
                Beautivo is brand new in your area. Create an account and we will notify you the moment
                professionals near you go live.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  to="/register"
                  className="rounded-full bg-brand-700 px-6 py-3 font-semibold text-white transition hover:bg-brand-600"
                >
                  Join as a customer
                </Link>
                <Link
                  to="/register"
                  className="rounded-full border border-brand-700 px-6 py-3 font-semibold text-brand-700 transition hover:bg-brand-50"
                >
                  Join as a professional
                </Link>
              </div>
            </div>
          )}
          {user?.role === 'customer' && favoriteError ? <p role="status" className="mt-4 text-sm text-amber-700">Saved barbers could not be loaded; hearts will update when you save one.</p> : null}
        </div>
      </section>

      {/* -------------------------------------------------------- How it works */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-2xl font-bold text-gray-900 sm:text-3xl">How it works</h2>
        <p className="mt-2 text-center text-gray-600">Three steps from browsing to booked.</p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <div
              key={step.title}
              className="group overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-brand-50">
                <img
                  src={step.image}
                  alt={step.alt}
                  loading="lazy"
                  decoding="async"
                  width="800"
                  height="600"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <span className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-lg shadow-sm backdrop-blur">
                  {step.icon}
                </span>
                <span className="absolute bottom-4 left-4 text-sm font-semibold uppercase tracking-[0.16em] text-white drop-shadow">
                  Step {index + 1}
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900">{step.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{step.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------ Features */}
      <section className="bg-white py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 lg:grid-cols-2">
          <div className="relative">
            <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-brand-100 to-brand-200/60 blur-xl" />
            <img
              src="/images/feature-spa.jpg"
              alt="Client enjoying a relaxing spa treatment"
              loading="lazy"
              decoding="async"
              width="900"
              height="1125"
              className="relative aspect-[4/5] w-full rounded-[2rem] object-cover shadow-xl"
            />
            <div className="absolute bottom-6 left-6 rounded-2xl bg-white/95 px-5 py-3 shadow-lg ring-1 ring-brand-100 backdrop-blur">
              <p className="text-sm font-semibold text-gray-900">98% would rebook</p>
              <p className="text-xs text-gray-500">Based on completed bookings</p>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Why people choose Beautivo
            </h2>
            <p className="mt-3 text-gray-600">
              Everything from how professionals are vetted to how you pay — designed to make a beauty
              appointment feel effortless.
            </p>
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              {FEATURES.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-3xl border border-gray-200 bg-slate-50 p-6 transition hover:border-brand-200 hover:bg-brand-50/50"
                >
                  <span className="text-2xl" aria-hidden="true">
                    {feature.icon}
                  </span>
                  <h3 className="mt-3 font-semibold text-gray-900">{feature.title}</h3>
                  <p className="mt-1 text-sm text-gray-600">{feature.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- Testimonials */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-2xl font-bold text-gray-900 sm:text-3xl">
          Loved by clients and stylists
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((testimonial) => (
            <figure
              key={testimonial.name}
              className="flex flex-col rounded-3xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="text-brand-500" aria-hidden="true">
                ★★★★★
              </div>
              <blockquote className="mt-4 flex-1 text-sm text-gray-700">
                “{testimonial.quote}”
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-gray-100 pt-4 text-sm">
                <img
                  src={testimonial.avatar}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  width="40"
                  height="40"
                  className="h-10 w-10 rounded-full object-cover"
                />
                <span>
                  <span className="block font-semibold text-gray-900">{testimonial.name}</span>
                  <span className="text-gray-500"> · {testimonial.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------------- CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 p-8 text-white shadow-sm">
            <img
              src="/images/cta-spa.jpg"
              alt=""
              loading="lazy"
              decoding="async"
              width="1600"
              height="700"
              className="absolute inset-0 h-full w-full object-cover opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-brand-500/90 via-brand-600/85 to-brand-700/90" />
            <div className="relative">
              <h2 className="text-2xl font-bold">Ready for your next appointment?</h2>
              <p className="mt-2 text-brand-50">
                Create a free account and book a professional in minutes.
              </p>
              <Link
                to={user ? '/discover' : '/register'}
                className="mt-6 inline-block rounded-full bg-white px-6 py-3 font-semibold text-brand-700 transition hover:bg-brand-50"
              >
                {user ? 'Find a professional' : 'Get started free'}
              </Link>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
            <img
              src="/images/hero-nails.jpg"
              alt=""
              loading="lazy"
              decoding="async"
              width="480"
              height="480"
              className="absolute -right-10 -top-10 h-48 w-48 rounded-full object-cover opacity-20"
            />
            <div className="relative">
              <h2 className="text-2xl font-bold text-gray-900">Grow your beauty business</h2>
              <p className="mt-2 text-gray-600">
                Offer your services on Beautivo, set your own prices, and accept bookings on your terms.
              </p>
              <Link
                to="/register"
                className="mt-6 inline-block rounded-full bg-brand-700 px-6 py-3 font-semibold text-white transition hover:bg-brand-600"
              >
                Join as a professional
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
