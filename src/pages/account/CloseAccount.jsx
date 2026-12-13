import { useEffect, useId, useRef, useState } from 'react';
import Field, { FormError } from '../../components/Field.jsx';
import { useAuth, useCloseAccount, useClosureSummary } from '../../hooks/useAuth.js';
import { CLOSURE_REASONS, PERMISSIONS } from '../../config/options.js';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// "Close my account" (FR-036), at the bottom of the Profile page. Closed by
// default: one button first, so nobody lands in a destructive form by accident.
export default function CloseAccount() {
  const { can } = useAuth();
  const [open, setOpen] = useState(false);
  if (!can(PERMISSIONS.ACCOUNT_CLOSE_OWN)) return null; // staff accounts are closed by a super admin

  return (
    <section className="panel danger-zone" aria-labelledby="close-account-title">
      <h2 id="close-account-title">Close your account</h2>
      {open ? (
        <CloseAccountForm onCancel={() => setOpen(false)} />
      ) : (
        <>
          <p className="muted">Permanently close your EstateHub account and erase your personal details.</p>
          <button type="button" className="btn btn--outline btn--danger" onClick={() => setOpen(true)}>
            Close my account…
          </button>
        </>
      )}
    </section>
  );
}

function CloseAccountForm({ onCancel }) {
  const { user } = useAuth();
  const summary = useClosureSummary(true);
  const close = useCloseAccount();
  const [form, setForm] = useState({ reason: '', password: '', confirm: false });
  const errors = close.error?.fieldErrors?.() ?? {};
  const checkboxId = useId();

  // The button that opened the form has gone: move focus to the first thing to read.
  const introRef = useRef(null);
  useEffect(() => introRef.current?.focus(), []);

  const reasons = Object.entries(CLOSURE_REASONS).filter(([, r]) => !r.roles || r.roles.includes(user.role));

  function onSubmit(e) {
    e.preventDefault();
    close.mutate({ password: form.password, confirm: form.confirm, reason: form.reason || undefined });
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <p ref={introRef} tabIndex={-1}>
        <strong>This cannot be undone.</strong> When you close your account:
      </p>
      <ul className="consequences">
        <li>You are logged out everywhere and can't log in again. You can sign up again with the same email later, as a new account.</li>
        <li>Your name, email, phone number and password are erased.</li>
        <ImpactList summary={summary} />
        <li>
          We keep only what the law or open complaints require us to keep, such as consent records and our own activity
          log, with your name and contact details removed.
        </li>
      </ul>

      <Field label="Why are you leaving? (optional)" hint="This helps us improve. It isn't linked to you once your account is closed.">
        {(props) => (
          <select {...props} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}>
            <option value="">Prefer not to say</option>
            {reasons.map(([value, r]) => (
              <option key={value} value={value}>{r.label}</option>
            ))}
          </select>
        )}
      </Field>

      <Field label="Your password" error={errors.password} hint="To confirm it's really you.">
        {(props) => (
          <input
            {...props}
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={(e) => {
              close.reset();
              setForm({ ...form, password: e.target.value });
            }}
          />
        )}
      </Field>

      <div className={`field ${errors.confirm ? 'has-error' : ''}`}>
        <label className="checkbox" htmlFor={checkboxId}>
          <input
            id={checkboxId}
            type="checkbox"
            checked={form.confirm}
            aria-invalid={Boolean(errors.confirm)}
            onChange={(e) => setForm({ ...form, confirm: e.target.checked })}
          />
          <span>I understand that closing my account is permanent.</span>
        </label>
        {errors.confirm && <p className="field__error">{errors.confirm}</p>}
      </div>

      {close.error && !Object.keys(errors).length && <FormError error={close.error} />}

      <div className="form-buttons">
        <button className="btn btn--danger-solid" type="submit" disabled={close.isPending}>
          {close.isPending ? 'Closing…' : 'Close my account'}
        </button>
        <button className="btn btn--outline" type="button" onClick={onCancel} disabled={close.isPending}>
          Keep my account
        </button>
      </div>
    </form>
  );
}

// The parts that depend on what this person has: listings, enquiries, favourites.
function ImpactList({ summary }) {
  if (summary.isPending) return <li className="muted">Checking your listings and enquiries…</li>;
  if (summary.isError) return <li>Your listings, enquiries and saved properties are removed or closed.</li>;

  const s = summary.data;
  const items = [];
  if (s.listings) items.push(`${plural(s.listings, 'listing')} will be withdrawn from EstateHub and their photos deleted.`);
  if (s.drafts) items.push(`${plural(s.drafts, 'draft listing')} will be deleted.`);
  if (s.openEnquiriesReceived) {
    items.push(`${plural(s.openEnquiriesReceived, 'open enquiry')} from buyers will be closed. Reply to them first if you need to.`);
  }
  if (s.openEnquiriesSent) {
    items.push(`${plural(s.openEnquiriesSent, 'open enquiry')} you sent will be closed, and your messages removed from listers' inboxes.`);
  }
  if (s.favourites) items.push(`${plural(s.favourites, 'saved property')} and your notifications will be deleted.`);
  if (!items.length) items.push('Your notifications will be deleted.');
  return items.map((text) => <li key={text}>{text}</li>);
}
