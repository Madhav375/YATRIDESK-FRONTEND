import { useState } from 'react';
import Field from '../../components/Field.jsx';
import useAction from '../../hooks/useAction.js';
import useForm from '../../hooks/useForm.js';
import { api } from '../../services/api.js';
import AuthShell from './AuthShell.jsx';

export default function ForgotPassword() {
  const { busy, run } = useAction();
  const { values, bind } = useForm({ email: '' });
  const [result, setResult] = useState(null);

  const submit = async (event) => {
    event.preventDefault();
    const data = await run(() => api.post('/auth/forgot-password', values));
    if (data) setResult(data);
  };

  return (
    <AuthShell title="Forgot password">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Registered email" type="email" required {...bind('email')} />
        <button className="btn w-full" disabled={busy}>
          Get reset link
        </button>
      </form>
      {result && (
        <div className="mt-4 rounded-md bg-mist p-3">
          <p>{result.message}</p>
          {result.resetLink && (
            <p className="mt-2">
              Email delivery is not configured:{' '}
              <a className="link" href={result.resetLink}>
                open reset link
              </a>
            </p>
          )}
        </div>
      )}
    </AuthShell>
  );
}
