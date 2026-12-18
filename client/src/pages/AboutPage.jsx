import { Link } from 'react-router-dom';
import StaticPage from '../components/StaticPage';

const SECTIONS = [
  {
    heading: 'Why we built Beautivo',
    body: [
      'Booking a salon or a home beauty visit used to mean phone calls, no-shows and guesswork about prices. Beautivo brings verified professionals, transparent pricing and real reviews into one place, so a booking takes less than a minute.',
      'We started with a simple idea: the people who make you look and feel your best are independent professionals, and they deserve a platform as polished as their work.',
    ],
  },
  {
    heading: 'What we do',
    body: [
      'Beautivo is a marketplace connecting customers with individual salon and beauty professionals. Customers can browse by service, city and price, request a home visit or reserve a chair at a salon, and pay through the platform.',
      'Professionals get a free storefront, their own pricing and availability, and a dashboard for requests, bookings and revenue.',
    ],
  },
  {
    heading: 'How it works',
    body: ['Three steps take you from browsing to booked:'],
    list: [
      'Discover verified professionals filtered by service, city and price.',
      'Book a time that works for you — at their salon or at home.',
      'Enjoy the service and leave a review to help the next client.',
    ],
  },
  {
    heading: 'Our values',
    body: ['Everything we ship comes back to a few simple promises:'],
    list: [
      'Trust first — every professional profile is reviewed before it goes live.',
      'Honest pricing — service prices are visible upfront, with no hidden fees.',
      'Fair to professionals — they set their own prices, schedule and terms.',
      'Real feedback — ratings come from completed bookings, not anonymous posts.',
    ],
  },
];

export default function AboutPage() {
  return (
    <div>
      <section className="bg-gradient-to-br from-brand-50 via-brand-100 to-brand-200">
        <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-16 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-brand-700 transition hover:text-brand-600"
            >
              <span aria-hidden="true">←</span> Back to home
            </Link>
            <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-1 text-sm font-medium text-brand-700 ring-1 ring-brand-200">
              ✨ About Beautivo
            </span>
            <h1 className="mt-6 text-3xl font-bold leading-tight text-gray-900 sm:text-4xl">
              Beauty professionals, booked your way
            </h1>
            <p className="mt-4 text-lg text-gray-700">
              We are building the place people go to when they want to look and feel their best —
              whether that is a quick mani, a full colour change, or a stylist at their own kitchen
              table.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/discover"
                className="rounded-full bg-brand-600 px-6 py-3 font-semibold text-white transition hover:bg-brand-700"
              >
                Discover professionals
              </Link>
              <Link
                to="/register"
                className="rounded-full border border-brand-600 px-6 py-3 font-semibold text-brand-700 transition hover:bg-brand-50"
              >
                Join as a professional
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-brand-300/50 to-brand-100/60 blur-xl" />
            <img
              src="/images/category-hair.jpg"
              alt="A stylist working on a client's hair in a salon"
              loading="lazy"
              decoding="async"
              width="900"
              height="675"
              className="relative aspect-[4/3] w-full rounded-[2rem] object-cover shadow-xl"
            />
          </div>
        </div>
      </section>

      <div className="bg-white">
        <StaticPage
          title="About Beautivo"
          subtitle="A marketplace for independent salon and home beauty professionals."
          sections={SECTIONS}
          showHeader={false}
        />
      </div>
    </div>
  );
}
