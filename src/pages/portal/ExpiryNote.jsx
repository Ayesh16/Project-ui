import { LISTING_VALIDITY_DAYS, RENEWAL_WINDOW_DAYS } from '../../config/options.js';
import { expiryInfo } from '../../utils/expiry.js';
import { formatDate } from '../../utils/format.js';

// Where the listing stands in its 90 days, and what the owner can do about it.
// The Renew button itself is in ListingActions, next to the other actions.
export default function ExpiryNote({ property }) {
  const info = expiryInfo(property);
  if (!info) return null;
  const date = formatDate(property.expiresAt);

  if (info.expired) {
    return (
      <div className="alert alert--warning expiry-note">
        <strong>Expired on {date}</strong>
        <p className="small">
          {info.canRenew
            ? `It is no longer shown on the site. Renew it to put it back for another ${LISTING_VALIDITY_DAYS} days.`
            : 'It is no longer shown on the site.'}
        </p>
      </div>
    );
  }

  if (info.soon && info.canRenew) {
    const days = info.daysLeft === 1 ? '1 day' : `${info.daysLeft} days`;
    return (
      <div className="alert alert--warning expiry-note">
        <strong>Expires in {days}</strong> <span className="small">({date})</span>
        <p className="small">Renew now to keep it on the site. The days you have left are kept.</p>
      </div>
    );
  }

  return (
    <p className="small muted">
      {property.status === 'approved' ? 'Live' : 'Valid'} until {date}
      {!info.soon && ` · you can renew from ${RENEWAL_WINDOW_DAYS} days before`}
    </p>
  );
}
