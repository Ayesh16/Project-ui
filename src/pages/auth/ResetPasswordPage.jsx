import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import Field, { FormError } from '../../components/Field.jsx';
import { useResetPassword } from '../../hooks/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { tokenFromHash } from '../../utils/resetLink.js';

// Step 2 of a password reset: the page the emailed link opens.
export default function ResetPasswordPage() {
  useDocumentTitle('Choose a new password');
  const { hash } = useLocation();
  const navigate = useNavigate();
  const reset = useResetPassword();
  const [token] = useState(() => tokenFromHash(hash));
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [mismatch, setMismatch] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>Link incomplete</h1>
          <p className="alert alert--error">
            This page needs the full link from your reset email. Open the link again, or request a new one.
          </p>
          <p><Link to="/forgot-password">Request a new link</Link></p>
        </div>
      </div>
    );
  }

  function onSubmit(e) {
    e.preventDefault();
    // Checked here only: the server never sees the second copy.
    if (form.password !== form.confirm) return setMismatch(true);
    setMismatch(false);
    reset.mutate(
      { token, password: form.password },
      {
        onSuccess: ({ data }) =>
          navigate('/login', { replace: true, state: { reason: data.message, success: true } }),
      },
    );
  }

  const errors = reset.error?.fieldErrors() ?? {};
  const linkDead = reset.error?.code === 'INVALID_RESET_LINK';

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={onSubmit} noValidate>
        <h1>Choose a new password</h1>

        <Field label="New password" error={errors.password} hint="At least 8 characters, with a letter and a number">
          {(props) => <input {...props} type="password" autoComplete="new-password" required value={form.password} onChange={set('password')} />}
        </Field>
        <Field label="Type it again" error={mismatch ? 'The two passwords do not match' : undefined}>
          {(props) => <input {...props} type="password" autoComplete="new-password" required value={form.confirm} onChange={set('confirm')} />}
        </Field>

        {reset.error && !Object.keys(errors).length && <FormError error={reset.error} />}
        {linkDead && <p><Link to="/forgot-password">Request a new link</Link></p>}

        <button className="btn btn--primary btn--block" type="submit" disabled={reset.isPending || linkDead}>
          {reset.isPending ? 'Saving…' : 'Save new password'}
        </button>
        <p className="muted small">After saving, you'll be logged out everywhere and can log in with the new password.</p>
      </form>
    </div>
  );
}
