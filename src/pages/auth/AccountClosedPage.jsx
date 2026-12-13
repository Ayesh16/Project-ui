import { Link } from 'react-router';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

// Where the person lands after closing their account. Public: they are logged out.
export default function AccountClosedPage() {
  useDocumentTitle('Account closed');
  return (
    <div className="auth-page">
      <div className="auth-card auth-card--wide">
        <h1>Your account is closed</h1>
        <p>
          We have logged you out everywhere and erased your personal details. We've sent a confirmation to your email
          address. It's the last email we'll send there.
        </p>
        <p>Thank you for using EstateHub. You're welcome back any time.</p>
        <div className="form-buttons">
          <Link className="btn btn--primary" to="/">Go to the home page</Link>
          <Link className="btn btn--outline" to="/register">Create a new account</Link>
        </div>
      </div>
    </div>
  );
}
