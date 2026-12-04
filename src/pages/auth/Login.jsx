import { Link, Navigate, useLocation } from 'react-router-dom';
import Field from '../../components/Field.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import useAction from '../../hooks/useAction.js';
import useForm from '../../hooks/useForm.js';
import AuthShell from './AuthShell.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const { busy, run } = useAction();
  const { values, bind } = useForm({ email: '', password: '' });
  const location = useLocation();

  if (user) return <Navigate to={location.state?.from || '/dashboard'} replace />;

  const submit = (event) => {
    event.preventDefault();
    run(() => login(values), 'Logged in');
  };

  return (
    <AuthShell title="Log in">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email" type="email" required autoComplete="email" {...bind('email')} />
        <Field
          label="Password"
          type="password"
          required
          autoComplete="current-password"
          {...bind('password')}
        />
        <button className="btn w-full" disabled={busy}>
          {busy ? 'Logging in...' : 'Log in'}
        </button>
      </form>
      <p className="mt-4 flex justify-between">
        <Link className="link" to="/forgot-password">
          Forgot password?
        </Link>
        <Link className="link" to="/register">
          Create account
        </Link>
      </p>
    </AuthShell>
  );
}
