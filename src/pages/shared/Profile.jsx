import PageHeader from '../../components/PageHeader.jsx';
import Field from '../../components/Field.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import useAction from '../../hooks/useAction.js';
import useForm from '../../hooks/useForm.js';
import { api, tokenStore } from '../../services/api.js';

function Details() {
  const { user, setUser } = useAuth();
  const { busy, run } = useAction();
  const { values, setValues, bind } = useForm({
    name: user.name,
    phone: user.phone,
    city: user.city,
    preferences: user.preferences,
    companyName: user.companyName,
    savedTravellers: user.savedTravellers || [],
  });
  const people = values.savedTravellers;

  const setPeople = (list) => setValues((old) => ({ ...old, savedTravellers: list }));
  const editPerson = (index, key, value) =>
    setPeople(people.map((person, i) => (i === index ? { ...person, [key]: value } : person)));

  const submit = (event) => {
    event.preventDefault();
    run(async () => {
      const data = await api.put('/auth/profile', values);
      setUser(data.user);
      setValues((old) => ({ ...old, savedTravellers: data.user.savedTravellers }));
    }, 'Profile saved');
  };

  return (
    <form onSubmit={submit} className="panel grid gap-4 sm:grid-cols-2">
      <Field label="Full name" required minLength={2} {...bind('name')} />
      <Field label="Email" value={user.email} disabled readOnly />
      <Field label="Phone" type="tel" {...bind('phone')} />
      <Field label="City" {...bind('city')} />
      {user.role === 'provider' && <Field label="Company name" required {...bind('companyName')} />}
      {user.role === 'traveller' && (
        <>
          <Field
            label="Travel preferences"
            as="textarea"
            className="sm:col-span-2"
            maxLength={500}
            {...bind('preferences')}
          />
          <fieldset className="sm:col-span-2">
            <legend className="font-semibold">Saved travellers</legend>
            {people.map((person, index) => (
              <div
                key={person._id || index}
                className="grid gap-2 sm:grid-cols-[1fr_90px_1fr_auto]"
              >
                {[
                  ['name', 'Name', 'text'],
                  ['age', 'Age', 'number'],
                  ['relation', 'Relation', 'text'],
                ].map(([key, label, type]) => (
                  <input
                    key={key}
                    className="input"
                    type={type}
                    min={type === 'number' ? 0 : undefined}
                    max={type === 'number' ? 120 : undefined}
                    required={key !== 'relation'}
                    placeholder={label}
                    aria-label={label}
                    value={person[key] ?? ''}
                    onChange={(event) => editPerson(index, key, event.target.value)}
                  />
                ))}
                <button
                  type="button"
                  className="btn-danger mt-1"
                  onClick={() => setPeople(people.filter((_, i) => i !== index))}
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn-light mt-2"
              onClick={() => setPeople([...people, { name: '', age: '', relation: '' }])}
            >
              Add traveller
            </button>
            <p className="mt-1 text-sm text-muted">Changes are kept after you save the profile.</p>
          </fieldset>
        </>
      )}
      <div className="sm:col-span-2">
        <button className="btn" disabled={busy}>
          Save profile
        </button>
      </div>
    </form>
  );
}

function PasswordForm() {
  const toast = useToast();
  const { busy, run } = useAction();
  const empty = { currentPassword: '', newPassword: '', confirm: '' };
  const { values, setValues, bind } = useForm(empty);

  const submit = (event) => {
    event.preventDefault();
    if (values.newPassword !== values.confirm) {
      toast.error('New passwords do not match');
      return;
    }
    run(async () => {
      const data = await api.put('/auth/change-password', values);
      tokenStore.set(data.token);
      setValues(empty);
    }, 'Password changed');
  };

  return (
    <form onSubmit={submit} className="panel mt-6 max-w-md space-y-4">
      <h2>Change password</h2>
      <Field label="Current password" type="password" required {...bind('currentPassword')} />
      <Field label="New password" type="password" required minLength={8} {...bind('newPassword')} />
      <Field label="Confirm new password" type="password" required {...bind('confirm')} />
      <button className="btn" disabled={busy}>
        Change password
      </button>
    </form>
  );
}

export default function Profile() {
  return (
    <>
      <PageHeader title="Profile and settings" />
      <Details />
      <PasswordForm />
    </>
  );
}
