import { Link } from 'react-router-dom';

/**
 * Shared shell for the simple marketing/legal pages linked from the footer.
 */
export default function StaticPage({ title, subtitle, updated, sections = [], showHeader = true }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      {showHeader ? (
        <>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand-700 transition hover:text-brand-600"
          >
            <span aria-hidden="true">←</span> Back to home
          </Link>

          <h1 className="mt-6 text-3xl font-bold text-gray-900 sm:text-4xl">{title}</h1>
          {subtitle ? <p className="mt-4 text-lg leading-relaxed text-gray-600">{subtitle}</p> : null}
        </>
      ) : null}

      <div className="mt-10 space-y-10">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-xl font-semibold text-gray-900">{section.heading}</h2>
            {section.body?.map((paragraph) => (
              <p key={paragraph} className="mt-3 leading-relaxed text-gray-600">
                {paragraph}
              </p>
            ))}
            {section.list ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-gray-600">
                {section.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </div>

      {updated ? <p className="mt-12 text-sm text-gray-400">Last updated {updated}</p> : null}
    </div>
  );
}
