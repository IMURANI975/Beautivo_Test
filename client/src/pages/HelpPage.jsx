import { Link } from 'react-router-dom';
import { ClockIcon, MailIcon, PhoneIcon } from '../components/Icons';

const FAQS = [
  {
    question: 'How do I book a professional?',
    answer:
      'Create a free account, browse professionals by service, city or price, then pick a time from their availability. You can request a visit at their salon or a home visit if they offer one.',
  },
  {
    question: 'Can a professional come to my home?',
    answer:
      'Yes — many professionals offer home service. Each profile shows a “Home service” badge when it is available, and you can filter for it while searching.',
  },
  {
    question: 'How are professionals verified?',
    answer:
      'Every professional profile is reviewed before it goes live. Verification covers identity, skills and the services they offer, so you book with confidence.',
  },

  {
    question: 'How do reviews work?',
    answer:
      'Only customers with a completed booking can leave a review. That way every rating comes from a real appointment and helps the next client decide.',
  },
  {
    question: 'I am a beauty professional — how do I join?',
    answer:
      'Register with a “Worker” account, complete your profile with your services, prices and availability, and start receiving booking requests on your professional dashboard.',
  },
];

const CONTACT_CHANNELS = [
  {
    Icon: MailIcon,
    title: 'Email support',
    detail: 'noreplybeautivo@gmail.com',
    href: 'noreplybeautivo@gmail.com',
    hint: 'We reply within one business day.',
  },
  {
    Icon: PhoneIcon,
    title: 'Call us',
    detail: '+ 250 79 170 5447',
    href: 'tel:+ 250 79 170 5447',
    hint: 'Every day, 9:00 – 21:00.',
  },
  {
    Icon: ClockIcon,
    title: 'Professional onboarding',
    detail: 'noreplybeautivo@gmail.com',
    href: 'noreplybeautivo@gmail.com',
    hint: 'For salon and studio owners.',
  },
];

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-brand-700 transition hover:text-brand-600"
      >
        <span aria-hidden="true">←</span> Back to home
      </Link>

      <div className="mt-6">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1 text-sm font-medium text-brand-700 ring-1 ring-brand-200">
          💬 Help center
        </span>
        <h1 className="mt-4 text-3xl font-bold text-gray-900 sm:text-4xl">How can we help?</h1>
        <p className="mt-3 text-lg text-gray-600">
          Quick answers to the questions we hear most, plus a way to reach a human.
        </p>
      </div>

      <div className="mt-10 space-y-3">
        {FAQS.map((faq) => (
          <details
            key={faq.question}
            className="group rounded-2xl border border-gray-200 bg-white px-5 py-4 shadow-sm transition open:border-brand-300"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-gray-900 marker:hidden">
              {faq.question}
              <span
                aria-hidden="true"
                className="text-xl font-normal text-brand-500 transition group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="mt-3 leading-relaxed text-gray-600">{faq.answer}</p>
          </details>
        ))}
      </div>

      <section id="contact" className="mt-12 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-2xl font-bold text-gray-900">Still need a hand?</h2>
        <p className="mt-2 text-gray-600">
          Our support team is happy to help with bookings, payments or joining as a professional.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {CONTACT_CHANNELS.map(({ Icon, title, detail, href, hint }) => (
            <a
              key={title}
              href={href}
              className="rounded-2xl border border-gray-200 bg-slate-50 p-5 transition hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-50"
            >
              <Icon className="h-5 w-5 text-brand-600" />
              <p className="mt-3 text-sm font-semibold text-gray-900">{title}</p>
              <p className="mt-1 text-sm text-brand-700">{detail}</p>
              <p className="mt-1 text-xs text-gray-500">{hint}</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
