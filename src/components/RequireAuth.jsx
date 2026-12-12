import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import { Loading } from './States.jsx';

// Wraps routes that need a logged-in user (and optionally a permission).
//
// This only improves the experience: it keeps people from landing on a page
// that cannot work. The SECURITY check is on the server, which refuses the API
// calls anyway. Never rely on hiding things in the browser.
export default function RequireAuth({ permission }) {
  const { user, isLoading, can } = useAuth();
  const location = useLocation();

  if (isLoading) return <Loading />;
  if (!user) {
    // Remember where they were going, and send them back after login.
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (permission && !can(permission)) return <Navigate to="/" replace />;
  return <Outlet />;
}
