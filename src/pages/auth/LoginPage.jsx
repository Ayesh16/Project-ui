import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import Field, { FormError } from '../../components/Field.jsx';
import { useAuth, useLogin } from '../../hooks/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PERMISSIONS } from '../../config/options.js';

// Where to go after logging in: back where they came from, otherwise the
// natural home for their role.
export function destinationAfterLogin(from, data) {
  if (from) return from;
  return data.permissions.includes(PERMISSIONS.PROPERTY_MANAGE_OWN) ? '/portal' : '/';
}

export default function LoginPage() {
  useDocumentTitle('Log in');
  const { user } = useAuth();
  const login = useLogin();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const [form, setForm] = useState({ email: '', password: '' });
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  // Already logged in (e.g. opened /login from a bookmark): nothing to do here.
  if (user && !login.isSuccess) return <Navigate to={from ?? '/'} replace />;

  function onSubmit(e) {
    e.preventDefault();
    login.mutate(form, {
      // replace: the login page is not kept in history, so Back doesn't return to it.
      onSuccess: ({ data }) => navigate(destinationAfterLogin(from, data), { replace: true }),
    });
  }

  const errors = login.error?.fieldErrors() ?? {};

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={onSubmit} noValidate>
        <h1>Log in</h1>
        {location.state?.reason && (
          <p className={`alert ${location.state.success ? 'alert--success' : 'alert--info'}`} role="status">
            {location.state.reason}
          </p>
        )}

        <Field label="Email" error={errors.email}>
          {(props) => <input {...props} type="email" autoComplete="email" required value={form.email} onChange={set('email')} />}
        </Field>
        <Field label="Password" error={errors.password}>
          {(props) => <input {...props} type="password" autoComplete="current-password" required value={form.password} onChange={set('password')} />}
        </Field>
        <p className="small forgot-link"><Link to="/forgot-password">Forgot password?</Link></p>

        {/* Wrong email or password, rate limit, suspended account... */}
        {login.error && !Object.keys(errors).length && <FormError error={login.error} />}

        <button className="btn btn--primary btn--block" type="submit" disabled={login.isPending}>
          {login.isPending ? 'Logging in…' : 'Log in'}
        </button>
        <p>
          New to EstateHub? <Link to="/register" state={location.state}>Create an account</Link>
        </p>
      </form>
    </div>
  );
}
