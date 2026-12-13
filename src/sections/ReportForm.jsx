import { useEffect, useId, useRef, useState } from 'react';
import Field, { FormError } from '../components/Field.jsx';
import { useCreateReport } from '../hooks/useReports.js';
import { BUYER_REPORT_REASONS, LISTING_REPORT_REASONS } from '../config/options.js';

// Tell EstateHub something is wrong with a listing or a buyer (BR-14).
//   <ReportForm about="listing" target={{ propertyId }} onClose={...} />
//   <ReportForm about="buyer" target={{ enquiryId }} onClose={...} />
export default function ReportForm({ about, target, onClose }) {
  const reasons = about === 'listing' ? LISTING_REPORT_REASONS : BUYER_REPORT_REASONS;
  const create = useCreateReport();
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const headingId = useId();
  // The "Report…" button that opened this form is gone now, so move keyboard
  // and screen-reader focus to the form instead of losing it.
  const headingRef = useRef(null);
  useEffect(() => headingRef.current?.focus(), []);

  const errors = create.error?.fieldErrors?.() ?? {};

  function onSubmit(e) {
    e.preventDefault();
    create.mutate({ ...target, reason, details: details.trim() || undefined });
  }

  if (create.isSuccess) {
    return (
      <div className="report report--sent" role="status">
        <p><strong>Thank you. We will review your report.</strong></p>
        <p className="small">
          Your reference is <strong>{create.data.reference}</strong>. We will let you know when we have looked into it.
          The {about === 'listing' ? 'lister' : 'buyer'} is not told who reported them.
        </p>
        <button type="button" className="link-button small" onClick={onClose}>Close</button>
      </div>
    );
  }

  const duplicate = create.error?.code === 'DUPLICATE_REPORT';

  return (
    <form className="report" onSubmit={onSubmit} noValidate aria-labelledby={headingId}>
      <h3 id={headingId} ref={headingRef} tabIndex={-1}>Report this {about}</h3>

      <fieldset className={errors.reason ? 'has-error' : ''}>
        <legend>What is wrong?</legend>
        {Object.entries(reasons).map(([value, text]) => (
          <label key={value} className="checkbox">
            <input type="radio" name="reason" value={value} checked={reason === value} onChange={() => setReason(value)} />
            <span>{text}</span>
          </label>
        ))}
        {errors.reason && <p className="field__error">{errors.reason}</p>}
      </fieldset>

      <Field
        label={reason === 'other' ? 'Details' : 'Details (optional)'}
        error={errors.details}
        hint="Only the EstateHub team sees this."
      >
        {(props) => <textarea {...props} rows={3} maxLength={1000} value={details} onChange={(e) => setDetails(e.target.value)} />}
      </Field>

      {duplicate ? (
        <div className="alert alert--info" role="alert">{create.error.message}</div>
      ) : (
        create.error && !Object.keys(errors).length && <FormError error={create.error} />
      )}

      <div className="report__buttons">
        <button className="btn btn--primary" type="submit" disabled={create.isPending}>
          {create.isPending ? 'Sending…' : 'Send report'}
        </button>
        <button className="btn btn--outline" type="button" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}
