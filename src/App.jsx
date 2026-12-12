import { Navigate, Route, Routes } from 'react-router';
import Layout from './components/Layout.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import HomePage from './pages/public/HomePage.jsx';
import SearchPage from './pages/public/SearchPage.jsx';
import PropertyPage from './pages/public/PropertyPage.jsx';
import NotFoundPage from './pages/public/NotFoundPage.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';
import AccountLayout from './pages/account/AccountLayout.jsx';
import FavouritesPage from './pages/account/FavouritesPage.jsx';
import EnquiriesPage from './pages/account/EnquiriesPage.jsx';
import ProfilePage from './pages/account/ProfilePage.jsx';
import PortalPage from './pages/portal/PortalPage.jsx';
import { useAuth } from './hooks/useAuth.js';
import { PERMISSIONS } from './config/options.js';

// The whole site map in one place. Nested <Route>s render inside their
// parent's <Outlet />: every page sits inside <Layout>, and account pages
// additionally inside <RequireAuth> and <AccountLayout>.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="properties" element={<SearchPage />} />
        <Route path="properties/:id" element={<PropertyPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />

        <Route element={<RequireAuth />}>
          <Route path="account" element={<AccountLayout />}>
            <Route index element={<AccountHome />} />
            <Route element={<RequireAuth permission={PERMISSIONS.FAVOURITE_MANAGE} />}>
              <Route path="favourites" element={<FavouritesPage />} />
            </Route>
            <Route element={<RequireAuth permission={PERMISSIONS.ENQUIRY_VIEW_OWN} />}>
              <Route path="enquiries" element={<EnquiriesPage />} />
            </Route>
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route element={<RequireAuth permission={PERMISSIONS.PROPERTY_MANAGE_OWN} />}>
          <Route path="portal/*" element={<PortalPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

// /account → the first tab this user has.
function AccountHome() {
  const { can } = useAuth();
  return <Navigate to={can(PERMISSIONS.FAVOURITE_MANAGE) ? 'favourites' : 'profile'} replace />;
}
