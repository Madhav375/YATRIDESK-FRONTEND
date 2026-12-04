import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Field from '../../components/Field.jsx';
import { Loader } from '../../components/Status.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import useAction from '../../hooks/useAction.js';
import useFetch from '../../hooks/useFetch.js';
import useForm from '../../hooks/useForm.js';
import { api } from '../../services/api.js';
import { date, inputDate, money, today } from '../../utils/format.js';

function BookingForm({ item }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { busy, run } = useAction();
  const trips = useFetch('/trips');
  const { values, bind } = useForm({
    startDate: '',
    contactPhone: user.phone || '',
    requests: '',
    tripId: '',
  });
  const [people, setPeople] = useState([{ name: user.name, age: '' }]);
  const availability = useFetch(
    values.startDate ? `/packages/${item._id}/availability?date=${values.startDate}` : null
  );

  const edit = (index, key, value) =>
    setPeople(people.map((person, i) => (i === index ? { ...person, [key]: value } : person)));

  const addSaved = (id) => {
    const saved = user.savedTravellers.find((person) => person._id === id);
    if (!saved) return;
    const filled = people.filter((person) => person.name && person.age !== '');
    if (filled.some((person) => person.name === saved.name)) return;
    const others = people.filter((person) => person.name !== saved.name);
    setPeople([...others, { name: saved.name, age: saved.age }]);
  };

  const submit = async (event) => {
    event.preventDefault();
    const data = await run(
      () => api.post('/bookings', { ...values, packageId: item._id, travellers: people }),
      'Booking request sent'
    );
    if (data) navigate(`/dashboard/bookings/${data.booking._id}`);
  };

  const first = inputDate(item.availableFrom);
  const seats = availability.data;

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="panel space-y-4">
        <Field
          label="Travel date"
          type="date"
          required
          min={first > today() ? first : today()}
          max={inputDate(item.availableTo)}
          {...bind('startDate')}
        />
        {values.startDate && seats && (
          <p className={seats.seatsLeft ? 'text-pine' : 'text-red-700'}>
            {seats.available ? `${seats.seatsLeft} seat(s) left` : 'Not available on this date'}
          </p>
        )}
        <fieldset>
          <legend className="font-semibold">Travellers</legend>
          {people.map((person, index) => (
            <div key={index} className="grid grid-cols-[1fr_80px_auto] gap-2">
              <input
                className="input"
                placeholder="Name"
                aria-label="Traveller name"
                required
                value={person.name}
                onChange={(event) => edit(index, 'name', event.target.value)}
              />
              <input
                className="input"
                placeholder="Age"
                aria-label="Traveller age"
                type="number"
                min="0"
                max="120"
                required
                value={person.age}
                onChange={(event) => edit(index, 'age', event.target.value)}
              />
              <button
                type="button"
                className="btn-danger mt-1"
                disabled={people.length === 1}
                onClick={() => setPeople(people.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            </div>
          ))}
          <div className="mt-2 flex flex-wrap items-end gap-3">
            <button
              type="button"
              className="btn-light"
              onClick={() => setPeople([...people, { name: '', age: '' }])}
            >
              Add traveller
            </button>
            {user.savedTravellers?.length > 0 && (
              <select
                className="input w-auto"
                value=""
                aria-label="Add a saved traveller"
                onChange={(event) => addSaved(event.target.value)}
              >
                <option value="">Add a saved traveller</option>
                {user.savedTravellers.map((person) => (
                  <option key={person._id} value={person._id}>
                    {person.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </fieldset>
        <Field label="Contact phone" type="tel" required {...bind('contactPhone')} />
        <Field
          label="Add to a trip (optional)"
          as="select"
          options={[
            ['', 'Not linked to a trip'],
            ...(trips.data?.items || []).map((trip) => [trip._id, trip.title]),
          ]}
          {...bind('tripId')}
        />
        <Field label="Special requests" as="textarea" maxLength={500} {...bind('requests')} />
      </div>

      <aside className="panel h-fit">
        <h2>{item.title}</h2>
        <p className="mt-1 text-muted">
          {item.durationDays} day(s). Open from {date(item.availableFrom)} to{' '}
          {date(item.availableTo)}.
        </p>
        <p className="mt-4">
          {money(item.price)} x {people.length}
        </p>
        <p className="font-display text-3xl font-bold">{money(item.price * people.length)}</p>
        <button className="btn mt-4 w-full" disabled={busy || (seats && !seats.available)}>
          Send booking request
        </button>
        <p className="mt-2 text-sm text-muted">Test payment comes on the next screen.</p>
      </aside>
    </form>
  );
}

export default function Checkout() {
  const { packageId } = useParams();
  const request = useFetch(`/packages/${packageId}`);

  return (
    <div className="container-page py-8">
      <h1 className="mb-6">Request a booking</h1>
      <Loader request={request}>{(data) => <BookingForm item={data.package} />}</Loader>
    </div>
  );
}
