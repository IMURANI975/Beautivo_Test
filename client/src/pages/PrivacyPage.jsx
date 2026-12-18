import StaticPage from '../components/StaticPage';

const SECTIONS = [
  {
    heading: 'Information we collect',
    body: [
      'When you create an account we store your name, email address and the role you choose. When you book a professional we also keep the service, date, time, price and — if you request a home visit — the address you provide.',
      'Professionals who join Beautivo additionally provide a bio, their service catalogue, prices and working hours.',
    ],
  },
  {
    heading: 'How we use it',
    body: [
      'We use your information to run the marketplace: matching you with professionals, taking and tracking bookings, processing payments, sending booking notifications and improving search results.',
      'We only send marketing email when you explicitly subscribe, and every email includes an unsubscribe link.',
    ],
  },
  {
    heading: 'Who we share it with',
    body: [
      'The professionals you book with see the details needed to complete your appointment. Payment providers process transactions on our behalf. We do not sell personal data to third parties.',
    ],
  },
  {
    heading: 'Your choices',
    body: [
      'You can review and update your profile at any time, request a copy of your data, or ask us to delete your account. Deleting your account removes your personal data from our systems, except where we are required to keep records for legal or accounting reasons.',
    ],
  },
  {
    heading: 'Cookies',
    body: [
      'We use a session cookie to keep you signed in and essential storage to remember your preferences. Optional analytics cookies are only set with your consent.',
    ],
  },
  {
    heading: 'Contact',
    body: [
      'Questions about your data? Write to us at hello@beautivo.com and we will get back to you within one business day.',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="bg-white">
      <StaticPage
        title="Privacy policy"
        subtitle="How Beautivo collects, uses and protects your personal information."
        updated="October 2026"
        sections={SECTIONS}
      />
    </div>
  );
}
