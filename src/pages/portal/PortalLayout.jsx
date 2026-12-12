import { NavLink, Outlet } from 'react-router';
import { useAuth } from '../../hooks/useAuth.js';
import { LISTER_ROLE_LABELS } from '../../config/options.js';
import { label } from '../../utils/format.js';

// Owner/agent dashboard (BRD screen 10). Same two-column frame as the buyer's
// account area, so it reuses the .account styles.
export default function PortalLayout() {
  const { user } = useAuth();
  return (
    <div className="container account portal">
      <div className="portal__head">
        <h1>Hello, {user.name.split(' ')[0]}</h1>
        <span className="badge badge--light portal__role">{label(LISTER_ROLE_LABELS, user.role)} portal</span>
      </div>
      <div className="account__layout">
        <nav className="account__nav" aria-label="Portal">
          {/* `end`: only active on /portal itself, not on every /portal/... page */}
          <NavLink to="/portal" end>My listings</NavLink>
          <NavLink to="/portal/listings/new">Add a listing</NavLink>
          <NavLink to="/portal/enquiries">Enquiries</NavLink>
          <NavLink to="/portal/profile">Profile</NavLink>
        </nav>
        <div className="account__content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
