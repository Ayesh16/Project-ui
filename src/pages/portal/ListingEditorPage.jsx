import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { FormError } from '../../components/Field.jsx';
import { EmptyState, ErrorState, Loading } from '../../components/States.jsx';
import ListingForm from './ListingForm.jsx';
import PhotoManager from './PhotoManager.jsx';
import ListingActions from './ListingActions.jsx';
import ModerationNote from './ModerationNote.jsx';
import ExpiryNote from './ExpiryNote.jsx';
import { useProperty } from '../../hooks/useProperties.js';
import { useCreateListing, useListingAction, useUpdateListing } from '../../hooks/usePortal.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { EDITABLE_STATUSES, LIVE_STATUSES, PROPERTY_STATUS_LABELS } from '../../config/options.js';
import {
  FIELD_NAMES, emptyForm, fromListing, missingForSubmit, numberFormatErrors, toPayload,
} from '../../utils/listingForm.js';
import { label } from '../../utils/format.js';

// /portal/listings/new  → create a draft (only the details; photos need a listing id first)
// /portal/listings/:id  → edit details, manage photos, submit for review
export default function ListingEditorPage() {
  const { id } = useParams();
  return id ? <EditListing id={id} /> : <NewListing />;
}

// Warn before closing the tab with unsaved changes. (Leaving through an
// in-app link is not caught: that needs React Router's data-router mode.)
function useWarnOnLeave(dirty) {
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
}

function NewListing() {
  useDocumentTitle('Add a listing');
  const create = useCreateListing();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [formatErrors, setFormatErrors] = useState({});
  const dirty = form.title !== '' || form.description !== '';
  useWarnOnLeave(dirty && !create.isSuccess);

  function onChange(next) {
    create.reset();
    setForm(next);
  }

  function save() {
    const problems = numberFormatErrors(form);
    setFormatErrors(problems);
    if (Object.keys(problems).length) return;
    create.mutate(toPayload(form), {
      // replace: Back from the editor should not return to an empty "new" form.
      onSuccess: (property) => navigate(`/portal/listings/${property.id}`, { replace: true, state: { created: true } }),
    });
  }

  const serverErrors = create.error?.fieldErrors() ?? {};
  const errors = { ...serverErrors, ...formatErrors };
  return (
    <>
      <h2>Add a listing</h2>
      <p className="muted">
        Fill in what you can: you can save a draft and finish it later. After saving, you can add photos and submit it for review.
      </p>
      <ListingForm form={form} onChange={onChange} errors={errors} onSubmit={save}>
        <div className="save-bar">
          {create.error && !Object.keys(serverErrors).length && <FormError error={create.error} />}
          {Object.keys(errors).length > 0 && <p className="field__error" role="alert">Please correct the highlighted fields.</p>}
          <button className="btn btn--primary" type="submit" disabled={create.isPending}>
            {create.isPending ? 'Saving…' : 'Save draft and continue'}
          </button>
        </div>
      </ListingForm>
    </>
  );
}

function EditListing({ id }) {
  const { data: property, isPending, error, refetch } = useProperty(id);
  useDocumentTitle(property ? `Edit: ${property.title}` : 'Edit listing');

  if (isPending) return <Loading />;
  if (error?.status === 404 || error?.code === 'INVALID_ID') {
    return <EmptyState title="Listing not found" action={{ to: '/portal', label: 'Back to my listings' }} />;
  }
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  // A key on the editor: if the user moves to ANOTHER listing, start with fresh state.
  return <Editor key={property.id} property={property} />;
}

function Editor({ property }) {
  const location = useLocation();
  const update = useUpdateListing(property.id);
  const [form, setForm] = useState(() => fromListing(property));
  const [dirty, setDirty] = useState(false);
  const [formatErrors, setFormatErrors] = useState({});
  useWarnOnLeave(dirty);

  const editable = EDITABLE_STATUSES.includes(property.status);
  const isLive = LIVE_STATUSES.includes(property.status);

  function onChange(next) {
    update.reset(); // hide the "Saved" message once they edit again
    setForm(next);
    setDirty(true);
  }

  function save() {
    const problems = numberFormatErrors(form);
    setFormatErrors(problems);
    if (Object.keys(problems).length) return;
    update.mutate(toPayload(form), {
      onSuccess: (saved) => {
        // Show what the server stored (trimmed text, "85,00,000" → "8500000").
        setForm(fromListing(saved));
        setDirty(false);
      },
    });
  }

  const serverErrors = update.error?.fieldErrors() ?? {};
  const errors = { ...serverErrors, ...formatErrors };

  return (
    <div className="editor">
      <Link className="back-link" to="/portal">← My listings</Link>
      <header className="editor__head">
        <div>
          <p className="property__meta">
            <span className={`pstatus pstatus--${property.status}`}>{label(PROPERTY_STATUS_LABELS, property.status)}</span>
            <span className="muted small">Ref. {property.reference}</span>
          </p>
          <h2>{property.title}</h2>
        </div>
        <Link
          className="btn btn--outline"
          to={`/properties/${property.id}`}
          state={{ from: `/portal/listings/${property.id}`, backLabel: 'Back to editor' }}
        >
          {property.status === 'approved' ? 'View on site' : 'Preview'}
        </Link>
      </header>

      {location.state?.created && property.status === 'draft' && (
        <p className="alert alert--success" role="status">Draft saved. Now add photos, then submit it for review.</p>
      )}
      <ModerationNote property={property} />
      <StatusNotice property={property} />
      <ExpiryNote property={property} />
      <ListingActions property={property} afterDelete="/portal" />

      <div className="editor__layout">
        <div className="editor__main">
          <ListingForm form={form} onChange={onChange} errors={errors} disabled={!editable} onSubmit={save}>
            {editable && (
              <div className="save-bar">
                {isLive && dirty && (
                  <p className="alert alert--info">
                    This listing is live. Saving changes hides it until our team has reviewed them again (usually within a day).
                  </p>
                )}
                {update.error && !Object.keys(serverErrors).length && <FormError error={update.error} />}
                {Object.keys(errors).length > 0 && <p className="field__error" role="alert">Please correct the highlighted fields.</p>}
                {update.isSuccess && !dirty && <p className="alert alert--success" role="status">Changes saved.</p>}
                <button className="btn btn--primary" type="submit" disabled={update.isPending || !dirty}>
                  {update.isPending ? 'Saving…' : isLive ? 'Save and send for review' : 'Save changes'}
                </button>
              </div>
            )}
          </ListingForm>
        </div>

        <aside className="editor__aside">
          <SubmitPanel property={property} dirty={dirty} />
          <PhotoManager property={property} editable={editable} />
        </aside>
      </div>
    </div>
  );
}

// What the current status means for the lister.
function StatusNotice({ property }) {
  const text = {
    submitted: 'Waiting for review. Editing is locked so our team checks exactly what you sent. We usually review within one working day.',
    under_review: 'Our team is reviewing this listing now. Editing is locked until they finish.',
    sold: 'Marked as sold. It is no longer shown on the site.',
    // Expired listings are explained by ExpiryNote, with the date and what to do.
  }[property.status];
  return text ? <p className="alert alert--info">{text}</p> : null;
}

// Submit for review (FR-043): a checklist of what is still missing, worked out
// from the SAVED listing, because the server checks the saved version too.
function SubmitPanel({ property, dirty }) {
  const submit = useListingAction();
  if (!['draft', 'changes_requested'].includes(property.status)) {
    return submit.isSuccess ? (
      <p className="alert alert--success" role="status">Submitted. We will review it and let you know.</p>
    ) : null;
  }

  const missing = missingForSubmit(property);
  // The server's answer wins: show its list if it refused.
  const serverMissing = submit.error?.code === 'INCOMPLETE_LISTING' ? submit.error.details.map((d) => d.field) : null;
  const shown = serverMissing ?? missing;
  const ready = missing.length === 0 && !dirty;

  return (
    <section className="panel submit-panel" aria-labelledby="submit-title">
      <h2 id="submit-title">Submit for review</h2>
      {shown.length > 0 ? (
        <>
          <p className="small">Still needed:</p>
          <ul className="checklist">
            {shown.map((f) => <li key={f}>{FIELD_NAMES[f] ?? f}</li>)}
          </ul>
        </>
      ) : (
        <p className="small">Everything required is filled in. Our team checks every listing before it goes live.</p>
      )}
      {dirty && <p className="small field__error">Save your changes before submitting.</p>}
      {submit.error && !serverMissing && <FormError error={submit.error} />}
      <button
        className="btn btn--accent btn--block"
        disabled={!ready || submit.isPending}
        onClick={() => submit.mutate({ id: property.id, action: 'submit' })}
      >
        {submit.isPending ? 'Submitting…' : property.status === 'changes_requested' ? 'Resubmit for review' : 'Submit for review'}
      </button>
    </section>
  );
}
