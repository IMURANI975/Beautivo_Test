import StaticPage from '../components/StaticPage';

const SECTIONS = [
  {
    heading: 'Using Beautivo',
    body: [
      'You need an account to book a professional and to manage your bookings. You are responsible for keeping your login details safe and for all activity that happens under your account.',
    ],
  },
  {
    heading: 'Bookings and payments',
    body: [
      'A booking is confirmed once the professional accepts your request. Prices shown on a profile are the prices you pay — Beautivo does not add hidden service fees.',
      'Payment is processed through Beautivo. If a professional cancels or a booking cannot be completed, the amount paid for that booking is returned to you.',
    ],
  },
  {
    heading: 'For professionals',
    body: [
      'Professionals set their own prices, availability and service area, and decide which bookings to accept. Profiles must stay accurate: outdated availability can lead to missed appointments and lost earnings.',
      'Professionals are expected to deliver the services they list, arrive on time for confirmed appointments and treat customers respectfully.',
    ],
  },
  {
    heading: 'Reviews',
    body: [
      'Only customers with a completed booking can leave a review, and a review can only be attached to your own booking. Reviews that are abusive, misleading or about someone else may be removed.',
    ],
  },
  {
    heading: 'Cancellations and refunds',
    body: [
      'Cancellation windows are set by each professional and are shown before you confirm a booking. Requests outside that window are handled case by case through our support team.',
    ],
  },
  {
    heading: 'Suspension and termination',
    body: [
      'We may suspend an account that breaches these terms, for example by spamming reviews, impersonating another professional or behaving in a way that puts another person at risk.',
    ],
  },
  {
    heading: 'Contact',
    body: [
      'Questions about these terms? Write to us at hello@beautivo.com.',
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="bg-white">
      <StaticPage
        title="Terms of service"
        subtitle="The agreement between you, Beautivo and the professionals you book with."
        updated="October 2026"
        sections={SECTIONS}
      />
    </div>
  );
}
