import { Link } from 'react-router';
import { useAuth } from '../../hooks/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

// Placeholder for the owner/agent portal: the next part to build.
export default function PortalPage() {
  useDocumentTitle('Owner portal');
  const { user } = useAuth();
  return (
    <div className="container">
      <div className="panel portal-placeholder">
        <h1>Welcome, {user.name.split(' ')[0]}</h1>
        <p>
          The owner and agent portal, where you will create listings, upload photos and answer enquiries, is being built.
        </p>
        <p className="muted">Meanwhile you can browse the site as buyers see it.</p>
        <Link className="btn btn--primary" to="/properties">Browse properties</Link>
      </div>
    </div>
  );
}
