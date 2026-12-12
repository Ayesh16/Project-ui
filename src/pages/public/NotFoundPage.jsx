import { EmptyState } from '../../components/States.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <div className="container">
      <EmptyState title="Page not found" action={{ to: '/', label: 'Go to the home page' }}>
        The page you are looking for does not exist or has moved.
      </EmptyState>
    </div>
  );
}
