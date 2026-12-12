import { useNavigate } from 'react-router';
import { useDeleteListing, useListingAction } from '../../hooks/usePortal.js';
import { LISTING_VALIDITY_DAYS } from '../../config/options.js';
import { expiryInfo } from '../../utils/expiry.js';
import { formatDate } from '../../utils/format.js';

// The status buttons that make sense for a listing's current status. The
// server's state machine (listingWorkflow.js) is the real rule; this only
// avoids offering buttons that would certainly be refused.
export default function ListingActions({ property, afterDelete }) {
  const action = useListingAction();
  const remove = useDeleteListing();
  const navigate = useNavigate();
  const { id, status, title } = property;
  const busy = action.isPending || remove.isPending;

  const run = (name) => action.mutate({ id, action: name });

  function markSold() {
    // Selling is final (no button undoes it), so ask first.
    if (window.confirm(`Mark "${title}" as sold? It will be taken off the site for good.`)) run('mark-sold');
  }

  function deleteDraft() {
    if (!window.confirm(`Delete the draft "${title}" and its photos? This cannot be undone.`)) return;
    remove.mutate(id, { onSuccess: () => afterDelete && navigate(afterDelete) });
  }

  const expiry = expiryInfo(property);
  const buttons = [];
  if (expiry?.canRenew) {
    buttons.push(
      <button key="renew" className="btn btn--accent" disabled={busy} onClick={() => run('renew')}>
        Renew for {LISTING_VALIDITY_DAYS} days
      </button>,
    );
  }
  if (status === 'approved' && !expiry?.expired) {
    buttons.push(<button key="pause" className="btn btn--outline" disabled={busy} onClick={() => run('pause')}>Pause</button>);
  }
  // Past its date, a paused listing must be renewed first (the server says LISTING_EXPIRED).
  if (status === 'paused' && property.pausedBy !== 'admin' && !expiry?.expired) {
    buttons.push(<button key="resume" className="btn btn--outline" disabled={busy} onClick={() => run('resume')}>Resume</button>);
  }
  if (['approved', 'paused', 'expired'].includes(status)) {
    buttons.push(<button key="sold" className="btn btn--outline" disabled={busy} onClick={markSold}>Mark as sold</button>);
  }
  if (status === 'draft') {
    buttons.push(<button key="delete" className="btn btn--outline btn--danger" disabled={busy} onClick={deleteDraft}>Delete draft</button>);
  }
  if (!buttons.length) return null;

  const error = action.error ?? remove.error;
  return (
    <div className="listing-actions">
      <div className="listing-actions__buttons">{buttons}</div>
      {error && <p className="field__error" role="alert">{error.message}</p>}
      {action.isSuccess && action.variables.action === 'renew' && (
        <p className="alert alert--success" role="status">
          Renewed. It stays on the site until {formatDate(action.data.expiresAt)}.
        </p>
      )}
    </div>
  );
}
