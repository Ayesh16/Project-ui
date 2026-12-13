import { Link, useNavigate, useSearchParams } from 'react-router';
import { useMarkAllRead, useMarkRead, useNotifications } from '../../hooks/useNotifications.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { EmptyState, ErrorState, Loading } from '../../components/States.jsx';
import Pagination from '../../components/Pagination.jsx';
import { timeAgo } from '../../utils/format.js';

// Everything EstateHub told this user: listing decisions, enquiries, expiry
// reminders. Opening one marks it read and goes where it points.
export default function NotificationsPage() {
  useDocumentTitle('Notifications');
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page')) || 1;
  const unread = params.get('show') === 'unread';
  const { data, isPending, error, refetch } = useNotifications({ page, unread });
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();
  const navigate = useNavigate();

  const notifications = data?.data.notifications ?? [];
  const meta = data?.meta;

  function open(n) {
    if (!n.readAt) markRead.mutate(n.id);
    if (n.link) navigate(n.link);
  }

  const setFilter = (show) => setParams(show ? { show } : {});

  return (
    <div className="container notifications-page">
      <div className="notifications-page__head">
        <h1>Notifications</h1>
        {meta?.unreadCount > 0 && (
          <button className="btn btn--outline" onClick={() => markAllRead.mutate()} disabled={markAllRead.isPending}>
            Mark all as read
          </button>
        )}
      </div>

      <div className="tabs" role="group" aria-label="Show">
        <button className={`tab ${!unread ? 'is-active' : ''}`} aria-pressed={!unread} onClick={() => setFilter(null)}>All</button>
        <button className={`tab ${unread ? 'is-active' : ''}`} aria-pressed={unread} onClick={() => setFilter('unread')}>
          Unread{meta?.unreadCount ? ` (${meta.unreadCount})` : ''}
        </button>
      </div>

      {isPending ? (
        <Loading />
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : notifications.length === 0 ? (
        <EmptyState title={unread ? 'All caught up' : 'No notifications yet'}>
          {unread ? 'You have read everything.' : "We'll let you know here about your listings and enquiries."}
        </EmptyState>
      ) : (
        <ul className="notification-list">
          {notifications.map((n) => (
            <li key={n.id}>
              <button className={`notification ${n.readAt ? '' : 'is-unread'}`} onClick={() => open(n)}>
                {!n.readAt && <span className="notification__dot" aria-label="Unread" />}
                <span className="notification__title">{n.title}</span>
                <span className="notification__body">{n.body}</span>
                <span className="notification__time muted small">{timeAgo(n.createdAt)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Pagination page={page} totalPages={meta?.totalPages} onChange={(p) => setParams({ ...(unread && { show: 'unread' }), page: p })} />
      <p className="muted small">
        Notifications are kept for 180 days. Choose whether we also email them in your <Link to="/account/profile">profile</Link>.
      </p>
    </div>
  );
}
