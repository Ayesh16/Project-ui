import { useNavigate } from 'react-router';
import { useDeleteListing, useListingAction } from '../../hooks/usePortal.js';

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

  const buttons = [];
  if (status === 'approved') buttons.push(<button key="pause" className="btn btn--outline" disabled={busy} onClick={() => run('pause')}>Pause</button>);
  if (status === 'paused' && property.pausedBy !== 'admin') {
    buttons.push(<button key="resume" className="btn btn--outline" disabled={busy} onClick={() => run('resume')}>Resume</button>);
  }
  if (status === 'approved' || status === 'paused') {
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
    </div>
  );
}
