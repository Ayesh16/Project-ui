import { NavLink, Outlet } from 'react-router';
import { useAuth } from '../../hooks/useAuth.js';
import { PERMISSIONS } from '../../config/options.js';

// Buyer dashboard (BRD screen 7): tabs on the left, the chosen page on the right.
export default function AccountLayout() {
  const { user, can } = useAuth();
  return (
    <div className="container account">
      <h1>Hello, {user.name.split(' ')[0]}</h1>
      <div className="account__layout">
        <nav className="account__nav" aria-label="Account">
          {can(PERMISSIONS.FAVOURITE_MANAGE) && <NavLink to="/account/favourites">Favourites</NavLink>}
          {can(PERMISSIONS.ENQUIRY_VIEW_OWN) && <NavLink to="/account/enquiries">My enquiries</NavLink>}
          <NavLink to="/account/profile">Profile</NavLink>
        </nav>
        <div className="account__content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
