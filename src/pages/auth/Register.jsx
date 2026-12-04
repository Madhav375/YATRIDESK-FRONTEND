import { Navigate } from 'react-router-dom';
import Field from '../../components/Field.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import useAction from '../../hooks/useAction.js';
import useForm from '../../hooks/useForm.js';
import AuthShell from './AuthShell.jsx';

export default function Register() {
  const { user, register } = useAuth();
  const toast = useToast();
  const { busy, run } = useAction();
  const { values, bind } = useForm({
    name: '',
    email: '',
    password: '',
    confirm: '',
    role: 'traveller',
    companyName: '',
  });

  if (user) return <Navigate to="/dashboard" replace />;

  const submit = (event) => {
    event.preventDefault();
    if (values.password !== values.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    run(() => register(values), 'Account created');
  };

  return (
    <AuthShell title="Create account">
      <form onSubmit={submit} className="space-y-4">
        <Field
          label="I am a"
          as="select"
          options={[
            ['traveller', 'Traveller'],
            ['provider', 'Travel partner / service provider'],
          ]}
          {...bind('role')}
        />
        <Field label="Full name" required minLength={2} {...bind('name')} />
        {values.role === 'provider' && (
          <Field label="Company name" required {...bind('companyName')} />
        )}
        <Field label="Email" type="email" required {...bind('email')} />
        <Field
          label="Password (8+ characters, letters and numbers)"
          type="password"
          required
          minLength={8}
          pattern="(?=.*[A-Za-z])(?=.*\d).{8,}"
          {...bind('password')}
        />
        <Field label="Confirm password" type="password" required {...bind('confirm')} />
        <button className="btn w-full" disabled={busy}>
          {busy ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  );
}
