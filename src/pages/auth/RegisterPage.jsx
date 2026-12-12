import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import Field, { FormError } from '../../components/Field.jsx';
import { useAuth, useRegister } from '../../hooks/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { destinationAfterLogin } from './LoginPage.jsx';

const ROLES = [
  ['buyer', 'Buy a property', 'Search, save and enquire'],
  ['owner', 'Sell my property', 'List as the owner'],
  ['agent', "I'm an agent", 'List for clients'],
];

export default function RegisterPage() {
  useDocumentTitle('Create an account');
  const { user } = useAuth();
  const register = useRegister();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const initialRole = ROLES.some(([r]) => r === searchParams.get('role')) ? searchParams.get('role') : 'buyer';

  const [form, setForm] = useState({
    role: initialRole,
    name: '',
    email: '',
    phone: '',
    password: '',
    acceptTerms: false,
    acceptPrivacy: false,
    marketingOptIn: false,
  });
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  if (user && !register.isSuccess) return <Navigate to="/" replace />;

  function onSubmit(e) {
    e.preventDefault();
    register.mutate(
      { ...form, phone: form.phone || undefined },
      { onSuccess: ({ data }) => navigate(destinationAfterLogin(location.state?.from, data), { replace: true }) },
    );
  }

  const errors = register.error?.fieldErrors() ?? {};

  return (
    <div className="auth-page">
      <form className="auth-card auth-card--wide" onSubmit={onSubmit} noValidate>
        <h1>Create your account</h1>

        <fieldset className="role-picker">
          <legend>I want to</legend>
          {ROLES.map(([value, title, sub]) => (
            <label key={value} className={form.role === value ? 'is-active' : ''}>
              <input type="radio" name="role" value={value} checked={form.role === value} onChange={set('role')} />
              <strong>{title}</strong>
              <span className="muted small">{sub}</span>
            </label>
          ))}
        </fieldset>

        <Field label="Full name" error={errors.name}>
          {(props) => <input {...props} autoComplete="name" value={form.name} onChange={set('name')} />}
        </Field>
        <Field label="Email" error={errors.email}>
          {(props) => <input {...props} type="email" autoComplete="email" value={form.email} onChange={set('email')} />}
        </Field>
        <Field label="Mobile number (optional)" error={errors.phone} hint="10-digit Indian mobile number">
          {(props) => <input {...props} type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} />}
        </Field>
        <Field label="Password" error={errors.password} hint="At least 8 characters, with a letter and a number">
          {(props) => <input {...props} type="password" autoComplete="new-password" value={form.password} onChange={set('password')} />}
        </Field>

        {/* Consent must be an active choice: never pre-ticked (FR-030, BRD 15). */}
        <label className={`checkbox ${errors.acceptTerms ? 'has-error' : ''}`}>
          <input type="checkbox" checked={form.acceptTerms} onChange={set('acceptTerms')} />
          <span>I accept the Terms of Use</span>
        </label>
        <label className={`checkbox ${errors.acceptPrivacy ? 'has-error' : ''}`}>
          <input type="checkbox" checked={form.acceptPrivacy} onChange={set('acceptPrivacy')} />
          <span>I have read the Privacy Policy</span>
        </label>
        {(errors.acceptTerms || errors.acceptPrivacy) && (
          <p className="field__error">Please accept the Terms of Use and the Privacy Policy to continue.</p>
        )}
        <label className="checkbox">
          <input type="checkbox" checked={form.marketingOptIn} onChange={set('marketingOptIn')} />
          <span>Send me property updates and offers (optional)</span>
        </label>

        {register.error && !Object.keys(errors).length && <FormError error={register.error} />}

        <button className="btn btn--primary btn--block" type="submit" disabled={register.isPending}>
          {register.isPending ? 'Creating account…' : 'Create account'}
        </button>
        <p>
          Already have an account? <Link to="/login" state={location.state}>Log in</Link>
        </p>
      </form>
    </div>
  );
}
