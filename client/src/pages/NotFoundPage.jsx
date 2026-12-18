import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <span className="text-6xl" aria-hidden="true">
        💄
      </span>
      <h1 className="mt-6 text-4xl font-bold text-gray-900">This page slipped away</h1>
      <p className="mt-3 text-lg text-gray-600">
        The link you followed does not exist any more. Let us get you back to something beautiful.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="rounded-full bg-brand-600 px-6 py-3 font-semibold text-white transition hover:bg-brand-700"
        >
          Back to home
        </Link>
        <Link
          to="/discover"
          className="rounded-full border border-brand-200 bg-brand-50 px-6 py-3 font-semibold text-brand-700 transition hover:bg-brand-100"
        >
          Discover professionals
        </Link>
      </div>
    </div>
  );
}
