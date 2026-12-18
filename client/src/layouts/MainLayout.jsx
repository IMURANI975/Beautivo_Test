import { useEffect, useRef, useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import { useAuth } from '../hooks/useAuth.js';

const BASE_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/discover', label: 'Discover' },
];

function displayName(user) {
  const name = [user.firstName, user.lastName].filter(Boolean).join(' ');
  return name || user.email;
}

export default function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const menuRef = useRef(null);

  const links = [...BASE_LINKS];
  if (user) {
    links.push({ to: '/dashboard', label: 'Dashboard' });
    links.push({ to: '/notifications', label: 'Notifications' });
    if (user.role === 'customer') {
      links.push({ to: '/bookings', label: 'My bookings' });
      links.push({ to: '/favorites', label: 'Favourite barbers' });
    } else if (user.role === 'worker') {
      links.push({ to: '/worker/bookings', label: 'Bookings' });
      links.push({
        to: user.workerProfileId ? '/worker/profile' : '/worker/setup',
        label: user.workerProfileId ? 'Profile' : 'Set up profile',
      });
    } else if (user.role === 'admin') {
      links.push({ to: '/admin', label: 'Manage users' });
      links.push({ to: '/admin/bookings', label: 'All bookings' });
    }
  }

  useEffect(() => {
    if (!menuOpen) return undefined;

    function handleClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuOpen]);

  async function handleLogout() {
    setMenuOpen(false);
    setMobileNavOpen(false);
    try {
      await logout();
    } finally {
      navigate('/');
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-brand-600 focus:px-5 focus:py-2.5 focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link to="/" onClick={() => setMobileNavOpen(false)} className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-bold text-white">
                  B
                </span>
                <span className="text-xl font-semibold tracking-tight text-gray-900">Beautivo</span>
              </Link>
              <span className="hidden text-sm text-gray-500 lg:inline">Salon &amp; home beauty marketplace</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen((open) => !open);
                setMenuOpen(false);
              }}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-700 transition hover:bg-brand-50 hover:text-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-300 sm:hidden"
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileNavOpen}
              aria-controls="primary-navigation"
            >
              {mobileNavOpen ? (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
                </svg>
              )}
            </button>
          </div>

          <nav
            id="primary-navigation"
            aria-label="Primary navigation"
            className={`${mobileNavOpen ? 'flex' : 'hidden'} flex-col items-stretch gap-1 text-sm text-gray-600 sm:flex sm:flex-row sm:items-center sm:justify-end`}
          >
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileNavOpen(false)}
                className="w-full rounded-xl px-4 py-2 font-medium transition hover:bg-brand-50 hover:text-brand-700 sm:w-auto sm:rounded-full"
              >
                {link.label}
              </Link>
            ))}

            {user ? (
              <div className="relative ml-1" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((open) => !open)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-left transition hover:border-brand-300 hover:bg-brand-50 sm:w-auto sm:justify-start sm:rounded-full"
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                    {(user.firstName || user.email || '?').charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden max-w-[10rem] truncate font-medium text-gray-800 sm:block">
                    {displayName(user)}
                  </span>
                  <span className="text-xs text-gray-400">▾</span>
                </button>

                {menuOpen ? (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-gray-200 bg-white py-1 shadow-lg"
                  >
                    <div className="border-b border-gray-100 px-4 py-2">
                      <p className="truncate text-sm font-medium text-gray-900">{displayName(user)}</p>
                      <p className="text-xs capitalize text-gray-500">{user.role}</p>
                    </div>
                    <Link
                      to="/dashboard"
                      role="menuitem"
                      onClick={() => { setMenuOpen(false); setMobileNavOpen(false); }}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand-50"
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/notifications"
                      role="menuitem"
                      onClick={() => { setMenuOpen(false); setMobileNavOpen(false); }}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand-50"
                    >
                      Notifications
                    </Link>
                    {user.role === 'admin' ? (
                      <Link
                        to="/admin"
                        role="menuitem"
                        onClick={() => { setMenuOpen(false); setMobileNavOpen(false); }}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand-50"
                      >
                        Manage users
                      </Link>
                    ) : null}
                    {user.role === 'admin' ? (
                      <Link
                        to="/admin/bookings"
                        role="menuitem"
                        onClick={() => { setMenuOpen(false); setMobileNavOpen(false); }}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand-50"
                      >
                        All bookings
                      </Link>
                    ) : null}
                    {user.role === 'customer' ? (
                      <>
                        <Link
                          to="/bookings"
                          role="menuitem"
                          onClick={() => { setMenuOpen(false); setMobileNavOpen(false); }}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand-50"
                        >
                          My bookings
                        </Link>
                        <Link
                          to="/favorites"
                          role="menuitem"
                          onClick={() => { setMenuOpen(false); setMobileNavOpen(false); }}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand-50"
                        >
                          Favourite barbers
                        </Link>
                      </>
                    ) : null}
                    {user.role === 'worker' ? (
                      <>
                        <Link
                          to="/worker/bookings"
                          role="menuitem"
                          onClick={() => { setMenuOpen(false); setMobileNavOpen(false); }}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand-50"
                        >
                          Booking requests
                        </Link>
                        <Link
                          to={user.workerProfileId ? '/worker/profile' : '/worker/setup'}
                          role="menuitem"
                          onClick={() => { setMenuOpen(false); setMobileNavOpen(false); }}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand-50"
                        >
                          {user.workerProfileId ? 'Manage profile' : 'Set up profile'}
                        </Link>
                      </>
                    ) : null}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="block w-full border-t border-gray-100 px-4 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      Sign out
                    </button>
                  </div>
                ) : null}
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileNavOpen(false)}
                  className="w-full rounded-xl px-4 py-2 font-medium transition hover:bg-brand-50 hover:text-brand-700 sm:w-auto sm:rounded-full"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileNavOpen(false)}
                  className="w-full rounded-xl bg-brand-600 px-5 py-2 text-center font-semibold text-white shadow-sm transition hover:bg-brand-700 sm:ml-1 sm:w-auto sm:rounded-full"
                >
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
