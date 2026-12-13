import { Navigate, Route, Routes } from 'react-router';
import Layout from './components/Layout.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import HomePage from './pages/public/HomePage.jsx';
import SearchPage from './pages/public/SearchPage.jsx';
import PropertyPage from './pages/public/PropertyPage.jsx';
import NotFoundPage from './pages/public/NotFoundPage.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/auth/ResetPasswordPage.jsx';
import AccountClosedPage from './pages/auth/AccountClosedPage.jsx';
import AccountLayout from './pages/account/AccountLayout.jsx';
import FavouritesPage from './pages/account/FavouritesPage.jsx';
import EnquiriesPage from './pages/account/EnquiriesPage.jsx';
import ProfilePage from './pages/account/ProfilePage.jsx';
import NotificationsPage from './pages/account/NotificationsPage.jsx';
import PortalLayout from './pages/portal/PortalLayout.jsx';
import ListingsPage from './pages/portal/ListingsPage.jsx';
import ListingEditorPage from './pages/portal/ListingEditorPage.jsx';
import InboxPage from './pages/portal/InboxPage.jsx';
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
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
        <Route path="account-closed" element={<AccountClosedPage />} />

        <Route element={<RequireAuth />}>
          <Route path="notifications" element={<NotificationsPage />} />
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

        {/* Owner/agent portal. The editor serves both "new" and ":id": a fixed
            segment like "new" always wins over a parameter in React Router. */}
        <Route element={<RequireAuth permission={PERMISSIONS.PROPERTY_MANAGE_OWN} />}>
          <Route path="portal" element={<PortalLayout />}>
            <Route index element={<ListingsPage />} />
            <Route element={<RequireAuth permission={PERMISSIONS.PROPERTY_CREATE} />}>
              <Route path="listings/new" element={<ListingEditorPage />} />
            </Route>
            <Route path="listings/:id" element={<ListingEditorPage />} />
            <Route element={<RequireAuth permission={PERMISSIONS.ENQUIRY_MANAGE_RECEIVED} />}>
              <Route path="enquiries" element={<InboxPage />} />
            </Route>
            <Route path="profile" element={<ProfilePage />} />
          </Route>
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
