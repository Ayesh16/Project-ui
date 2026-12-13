import { useState } from 'react';
import { Link } from 'react-router';
import Field, { FormError } from '../../components/Field.jsx';
import { useForgotPassword } from '../../hooks/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

// Step 1 of a password reset: ask for the email address.
//
// The API answers the same way whether or not the address has an account, so
// this page can't (and shouldn't) say "no such account". It always shows the
// same "check your inbox" message.
export default function ForgotPasswordPage() {
  useDocumentTitle('Forgot password');
  const forgot = useForgotPassword();
  const [email, setEmail] = useState('');

  function onSubmit(e) {
    e.preventDefault();
    forgot.mutate({ email });
  }

  if (forgot.isSuccess) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>Check your email</h1>
          <p className="alert alert--success" role="status">{forgot.data.data.message}</p>
          <p className="muted small">
            Nothing arrived? Check your spam folder, or wait a minute and{' '}
            <button type="button" className="link-button" onClick={() => forgot.reset()}>try again</button>.
          </p>
          <p><Link to="/login">Back to log in</Link></p>
        </div>
      </div>
    );
  }

  const errors = forgot.error?.fieldErrors() ?? {};

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={onSubmit} noValidate>
        <h1>Forgot your password?</h1>
        <p className="muted">Enter the email you signed up with and we'll send you a link to choose a new password.</p>

        <Field label="Email" error={errors.email}>
          {(props) => <input {...props} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />}
        </Field>

        {forgot.error && !Object.keys(errors).length && <FormError error={forgot.error} />}

        <button className="btn btn--primary btn--block" type="submit" disabled={forgot.isPending}>
          {forgot.isPending ? 'Sending…' : 'Send reset link'}
        </button>
        <p><Link to="/login">Back to log in</Link></p>
      </form>
    </div>
  );
}
