import { useNavigate, useParams } from 'react-router-dom';
import Field from '../../components/Field.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import useAction from '../../hooks/useAction.js';
import useForm from '../../hooks/useForm.js';
import { api } from '../../services/api.js';
import AuthShell from './AuthShell.jsx';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { busy, run } = useAction();
  const { values, bind } = useForm({ password: '', confirm: '' });

  const submit = async (event) => {
    event.preventDefault();
    if (values.password !== values.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    const done = await run(
      () => api.post(`/auth/reset-password/${token}`, { password: values.password }),
      'Password updated'
    );
    if (done) navigate('/login');
  };

  return (
    <AuthShell title="Set a new password">
      <form onSubmit={submit} className="space-y-4">
        <Field label="New password" type="password" required minLength={8} {...bind('password')} />
        <Field label="Confirm password" type="password" required {...bind('confirm')} />
        <button className="btn w-full" disabled={busy}>
          Update password
        </button>
      </form>
    </AuthShell>
  );
}
