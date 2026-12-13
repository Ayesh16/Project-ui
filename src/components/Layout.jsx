import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useAuth, useLogout } from '../hooks/useAuth.js';
import { useUnreadCount } from '../hooks/useNotifications.js';
import { PERMISSIONS } from '../config/options.js';

// The frame around every page: header, the page itself (<Outlet />), footer.
export default function Layout() {
  const { pathname } = useLocation();

  // A new page should start at the top (React Router keeps the scroll position
  // otherwise). Only on a new PATH: changing filters (?query) should not jump.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main" className="main">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

function Logo() {
  return (
    <Link to="/" className="logo" aria-label="EstateHub home">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="var(--color-navy)" />
        <path d="M7 16 16 8l9 8v9h-6v-6h-6v6H7z" fill="var(--color-teal)" />
        <circle cx="24" cy="9" r="2.5" fill="var(--color-gold)" />
      </svg>
      <span>Estate<b>Hub</b></span>
    </Link>
  );
}

function Header() {
  const { user, can } = useAuth();
  const logout = useLogout();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu after navigating. Braces matter: an effect may only
  // return a clean-up function, so `() => setMenuOpen(false)` style one-liners
  // that return a value are a habit to avoid.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isLister = can(PERMISSIONS.PROPERTY_MANAGE_OWN);
  const unread = useUnreadCount(); // the same cached query as the bell: one request, not two

  return (
    <header className="header">
      <div className="container header__inner">
        <Logo />
        <button
          className="header__menu-btn"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? 'Close' : 'Menu'}
          {/* On phones the bell is inside the closed menu, so show the count here too. */}
          {user && unread > 0 && !menuOpen && (
            <span className="bell__count" aria-label={`${unread} unread notifications`}>{unread > 99 ? '99+' : unread}</span>
          )}
        </button>

        <nav id="main-nav" className={`header__nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main">
          <NavLink to="/properties">Buy property</NavLink>
          <NavLink to={isLister ? '/portal/listings/new' : '/register?role=owner'}>List your property</NavLink>

          <div className="header__account">
            {user ? (
              <>
                <NotificationsLink />
                <NavLink to={isLister ? '/portal' : '/account'}>
                  {isLister ? 'My portal' : 'My account'}
                </NavLink>
                <button
                  className="btn btn--ghost"
                  onClick={() => logout.mutate(undefined, { onSuccess: () => navigate('/') })}
                  disabled={logout.isPending}
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login">Log in</NavLink>
                <Link to="/register" className="btn btn--primary">Sign up</Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

// A bell with the number of unread notifications. The number is also in the
// link's accessible name, so screen readers say "Notifications, 3 unread".
function NotificationsLink() {
  const count = useUnreadCount();
  const shown = count > 99 ? '99+' : count;
  return (
    <NavLink to="/notifications" className="bell" aria-label={count ? `Notifications, ${count} unread` : 'Notifications'}>
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 3a6 6 0 0 0-6 6v3.6L4.3 16a1 1 0 0 0 .9 1.5h13.6a1 1 0 0 0 .9-1.5L18 12.6V9a6 6 0 0 0-6-6Zm-2 16a2 2 0 0 0 4 0Z"
          fill="currentColor"
        />
      </svg>
      <span className="bell__label">Notifications</span>
      {count > 0 && <span className="bell__count" aria-hidden="true">{shown}</span>}
    </NavLink>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div>
          <Logo />
          <p className="muted">A property marketplace for buying and selling homes, plots and commercial spaces across Tamil Nadu.</p>
        </div>
        <nav aria-label="Footer">
          <Link to="/properties">Search properties</Link>
          <Link to="/register?role=owner">List your property</Link>
          <Link to="/login">Log in</Link>
        </nav>
        <p className="footer__note muted">
          Every listing is reviewed before it is published. Always verify documents before making any payment.
          <br />© {new Date().getFullYear()} EstateHub
        </p>
      </div>
    </footer>
  );
}
