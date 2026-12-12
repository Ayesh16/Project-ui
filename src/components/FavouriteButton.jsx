import { useLocation, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import { useFavouriteIds, useToggleFavourite } from '../hooks/useFavourites.js';
import { PERMISSIONS } from '../config/options.js';

// Heart button to save a listing. Visitors are sent to log in first and come
// back to the same page afterwards.
export default function FavouriteButton({ propertyId, title, variant = 'icon' }) {
  const { user, can } = useAuth();
  const ids = useFavouriteIds();
  const toggle = useToggleFavourite();
  const navigate = useNavigate();
  const location = useLocation();

  // Owners and agents don't have favourites: show nothing rather than a button that fails.
  if (user && !can(PERMISSIONS.FAVOURITE_MANAGE)) return null;

  const saved = ids.includes(propertyId);

  function onClick() {
    if (!user) {
      navigate('/login', { state: { from: location.pathname + location.search, reason: 'Log in to save properties.' } });
      return;
    }
    toggle.mutate({ propertyId, saved });
  }

  return (
    <button
      type="button"
      className={`fav-btn fav-btn--${variant} ${saved ? 'is-saved' : ''}`}
      onClick={onClick}
      // aria-pressed tells screen readers this is an on/off toggle.
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from favourites` : `Save ${title} to favourites`}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.6 3.3 5 6.9 5c2 0 3.4 1 5.1 3 1.7-2 3.1-3 5.1-3 3.6 0 5.7 3.6 4.4 6.8C19.5 16.4 12 21 12 21z" />
      </svg>
      {variant === 'full' && <span>{saved ? 'Saved' : 'Save'}</span>}
    </button>
  );
}
