import { useState } from 'react';
import Field, { FormError } from '../../components/Field.jsx';
import { useAuth, useUpdateProfile } from '../../hooks/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { formatDate } from '../../utils/format.js';

// FR-033: buyers update the fields they are allowed to change.
export default function ProfilePage() {
  useDocumentTitle('Profile');
  const { user } = useAuth();
  const update = useUpdateProfile();
  const [form, setForm] = useState({ name: user.name, phone: user.phone ?? '' });
  const set = (key) => (e) => {
    update.reset(); // hide the old "Saved" message once they edit again
    setForm({ ...form, [key]: e.target.value });
  };

  function onSubmit(e) {
    e.preventDefault();
    update.mutate({ name: form.name, phone: form.phone || null }); // null removes the phone
  }

  const errors = update.error?.fieldErrors() ?? {};

  return (
    <form className="panel profile" onSubmit={onSubmit} noValidate>
      <h2>Profile</h2>
      <Field label="Full name" error={errors.name}>
        {(props) => <input {...props} autoComplete="name" value={form.name} onChange={set('name')} />}
      </Field>
      <Field label="Email" hint="Your email cannot be changed here.">
        {(props) => <input {...props} value={user.email} readOnly />}
      </Field>
      <Field label="Mobile number" error={errors.phone}>
        {(props) => <input {...props} type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} />}
      </Field>

      {update.error && !Object.keys(errors).length && <FormError error={update.error} />}
      {update.isSuccess && <p className="alert alert--success" role="status">Your profile has been saved.</p>}

      <button className="btn btn--primary" type="submit" disabled={update.isPending}>
        {update.isPending ? 'Saving…' : 'Save changes'}
      </button>
      <p className="muted small">Member since {formatDate(user.createdAt)}</p>
    </form>
  );
}
