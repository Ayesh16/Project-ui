import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import Field, { FormError } from '../components/Field.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useCreateEnquiry } from '../hooks/useEnquiries.js';
import { PERMISSIONS, VISIT_SLOT_LABELS } from '../config/options.js';
import { istDate } from '../utils/format.js';

// FR-025: ask a question or request a visit. What is shown depends on who is looking.
export default function EnquiryForm({ property }) {
  const { user, isLoading, can } = useAuth();
  const location = useLocation();

  if (isLoading) return null;
  if (!user) {
    return (
      <div className="enquiry">
        <h2>Interested in this property?</h2>
        <p className="muted">Log in or create a free buyer account to contact the {property.listedBy?.role ?? 'lister'}.</p>
        <Link className="btn btn--primary btn--block" to="/login" state={{ from: location.pathname, reason: 'Log in to send an enquiry.' }}>
          Log in to enquire
        </Link>
        <Link className="btn btn--outline btn--block" to="/register" state={{ from: location.pathname }}>
          Create an account
        </Link>
      </div>
    );
  }
  if (!can(PERMISSIONS.ENQUIRY_CREATE)) {
    return (
      <div className="enquiry">
        <h2>Enquiries</h2>
        <p className="muted">Enquiries are sent from buyer accounts. You are signed in as {/^[aeiou]/.test(user.role) ? 'an' : 'a'} {user.role.replace('_', ' ')}.</p>
      </div>
    );
  }
  return <BuyerEnquiryForm property={property} user={user} />;
}

function BuyerEnquiryForm({ property, user }) {
  const create = useCreateEnquiry();
  const [form, setForm] = useState({
    type: 'enquiry',
    message: `Hi, I am interested in "${property.title}" (${property.reference}). Please share more details.`,
    phone: user.phone ?? '',
    preferredDate: istDate(1),
    timeSlot: 'morning',
    shareContact: false,
  });
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  // Turn the API's validation details into messages next to each field.
  const errors = create.error?.fieldErrors?.() ?? {};

  function onSubmit(e) {
    e.preventDefault();
    const isVisit = form.type === 'visit_request';
    create.mutate({
      propertyId: property.id,
      type: form.type,
      message: form.message,
      phone: form.phone || undefined,
      visit: isVisit ? { preferredDate: form.preferredDate, timeSlot: form.timeSlot } : undefined,
      shareContact: form.shareContact,
    });
  }

  // Contact/enquiry confirmation (BRD screen 10).
  if (create.isSuccess) {
    const enquiry = create.data;
    return (
      <div className="enquiry enquiry--sent" role="status">
        <h2>{enquiry.type === 'visit_request' ? 'Visit request sent' : 'Enquiry sent'}</h2>
        <p>Your reference is <strong>{enquiry.reference}</strong>.</p>
        <p className="muted">
          {enquiry.lister?.name ?? 'The lister'} will contact you at {enquiry.contact.email}
          {enquiry.contact.phone ? ` or ${enquiry.contact.phone}` : ''}.
        </p>
        <Link className="btn btn--outline btn--block" to="/account/enquiries">Track it in My enquiries</Link>
      </div>
    );
  }

  const duplicate = create.error?.code === 'DUPLICATE_ENQUIRY';

  return (
    <form className="enquiry" onSubmit={onSubmit} noValidate>
      <h2>Contact the {property.listedBy?.role ?? 'lister'}</h2>

      <div className="segmented" role="radiogroup" aria-label="Type of request">
        {[['enquiry', 'Ask a question'], ['visit_request', 'Request a visit']].map(([value, text]) => (
          <label key={value} className={form.type === value ? 'is-active' : ''}>
            <input type="radio" name="type" value={value} checked={form.type === value} onChange={set('type')} />
            {text}
          </label>
        ))}
      </div>

      {form.type === 'visit_request' && (
        <div className="field-row">
          <Field label="Preferred date" error={errors['visit.preferredDate'] ?? errors.visit}>
            {(props) => (
              // min/max follow the API rule: tomorrow up to 60 days ahead, in India time.
              <input type="date" {...props} min={istDate(1)} max={istDate(60)} value={form.preferredDate} onChange={set('preferredDate')} />
            )}
          </Field>
          <Field label="Time" error={errors['visit.timeSlot']}>
            {(props) => (
              <select {...props} value={form.timeSlot} onChange={set('timeSlot')}>
                {Object.entries(VISIT_SLOT_LABELS).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
              </select>
            )}
          </Field>
        </div>
      )}

      <Field label="Message" error={errors.message}>
        {(props) => <textarea {...props} rows={4} maxLength={1000} value={form.message} onChange={set('message')} />}
      </Field>

      <Field label="Phone (optional)" error={errors.phone} hint={`We will also share your email, ${user.email}.`}>
        {(props) => <input {...props} type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} />}
      </Field>

      <label className={`checkbox ${errors.shareContact ? 'has-error' : ''}`}>
        <input type="checkbox" checked={form.shareContact} onChange={set('shareContact')} />
        <span>I agree to share my name, email and phone number with the lister of this property.</span>
      </label>
      {errors.shareContact && <p className="field__error">{errors.shareContact}</p>}

      {duplicate ? (
        <div className="alert alert--info" role="alert">
          {create.error.message} <Link to="/account/enquiries">See my enquiries</Link>
        </div>
      ) : (
        create.error && !Object.keys(errors).length && <FormError error={create.error} />
      )}

      <button className="btn btn--primary btn--block" type="submit" disabled={create.isPending}>
        {create.isPending ? 'Sending…' : form.type === 'visit_request' ? 'Request visit' : 'Send enquiry'}
      </button>
    </form>
  );
}
