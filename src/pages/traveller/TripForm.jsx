import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Field from '../../components/Field.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import { Empty, Loader } from '../../components/Status.jsx';
import useAction from '../../hooks/useAction.js';
import useFetch from '../../hooks/useFetch.js';
import useForm from '../../hooks/useForm.js';
import { api } from '../../services/api.js';
import { inputDate, today } from '../../utils/format.js';

function Form({ trip, destinations }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { busy, run } = useAction();
  const { values, bind } = useForm({
    title: trip?.title || '',
    destinationId:
      trip?.destinationId?._id || params.get('destination') || destinations[0]?._id || '',
    startDate: inputDate(trip?.startDate),
    endDate: inputDate(trip?.endDate),
    travellers: trip?.travellers || 1,
    notes: trip?.notes || '',
  });

  const submit = async (event) => {
    event.preventDefault();
    const data = await run(
      () => (trip ? api.put(`/trips/${trip._id}`, values) : api.post('/trips', values)),
      'Trip saved'
    );
    if (data) navigate(`/dashboard/trips/${data.trip._id}`);
  };

  return (
    <form onSubmit={submit} className="panel grid gap-4 sm:grid-cols-2">
      <Field label="Trip title" required {...bind('title')} />
      <Field
        label="Destination"
        as="select"
        required
        options={destinations.map((item) => [item._id, item.name])}
        {...bind('destinationId')}
      />
      <Field
        label="Start date"
        type="date"
        required
        min={trip ? undefined : today()}
        {...bind('startDate')}
      />
      <Field
        label="End date"
        type="date"
        required
        min={values.startDate || today()}
        {...bind('endDate')}
      />
      <Field
        label="Number of travellers"
        type="number"
        min="1"
        max="50"
        required
        {...bind('travellers')}
      />
      <Field label="Notes" as="textarea" className="sm:col-span-2" {...bind('notes')} />
      <div className="sm:col-span-2">
        <button className="btn" disabled={busy}>
          Save trip
        </button>
      </div>
    </form>
  );
}

export default function TripForm() {
  const { id } = useParams();
  const destinations = useFetch('/destinations?limit=100');
  const existing = useFetch(id ? `/trips/${id}` : null);

  return (
    <>
      <PageHeader title={id ? 'Edit trip' : 'Plan a trip'} />
      <Loader request={destinations}>
        {({ items }) => {
          if (!items.length) return <Empty message="No destinations are available yet." />;
          if (!id) return <Form destinations={items} />;
          return (
            <Loader request={existing}>
              {({ trip }) => <Form trip={trip} destinations={items} />}
            </Loader>
          );
        }}
      </Loader>
    </>
  );
}
