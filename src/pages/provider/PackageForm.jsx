import { useNavigate, useParams } from 'react-router-dom';
import Field from '../../components/Field.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import { Empty, Loader } from '../../components/Status.jsx';
import useAction from '../../hooks/useAction.js';
import useFetch from '../../hooks/useFetch.js';
import useForm from '../../hooks/useForm.js';
import { api } from '../../services/api.js';
import { inputDate, today } from '../../utils/format.js';

function Form({ item, destinations }) {
  const navigate = useNavigate();
  const { busy, run } = useAction();
  const { values, bind } = useForm({
    title: item?.title || '',
    destinationId: item?.destinationId?._id || destinations[0]._id,
    type: item?.type || 'Tour',
    status: item?.status || 'published',
    price: item?.price || '',
    durationDays: item?.durationDays || 1,
    capacity: item?.capacity || 10,
    availableFrom: inputDate(item?.availableFrom) || today(),
    availableTo: inputDate(item?.availableTo),
    description: item?.description || '',
    inclusions: item?.inclusions?.join('\n') || '',
    images: item?.images?.join('\n') || '',
  });

  const submit = async (event) => {
    event.preventDefault();
    const saved = await run(
      () => (item ? api.put(`/packages/${item._id}`, values) : api.post('/packages', values)),
      'Package saved'
    );
    if (saved) navigate('/dashboard/packages');
  };

  return (
    <form onSubmit={submit} className="panel grid gap-4 sm:grid-cols-2">
      <Field label="Title" required {...bind('title')} />
      <Field
        label="Destination"
        as="select"
        options={destinations.map((entry) => [entry._id, entry.name])}
        {...bind('destinationId')}
      />
      <Field label="Type" as="select" options={['Tour', 'Hotel', 'Activity']} {...bind('type')} />
      <Field
        label="Status"
        as="select"
        options={[
          ['published', 'Published'],
          ['draft', 'Draft (hidden)'],
        ]}
        {...bind('status')}
      />
      <Field label="Price per person (INR)" type="number" min="1" required {...bind('price')} />
      <Field
        label="Duration in days"
        type="number"
        min="1"
        max="60"
        required
        {...bind('durationDays')}
      />
      <Field
        label="Seats per date"
        type="number"
        min="1"
        max="1000"
        required
        {...bind('capacity')}
      />
      <span className="hidden sm:block" />
      <Field label="Available from" type="date" required {...bind('availableFrom')} />
      <Field
        label="Available to"
        type="date"
        required
        min={values.availableFrom}
        {...bind('availableTo')}
      />
      <Field
        label="Description (20+ characters)"
        as="textarea"
        required
        minLength={20}
        className="sm:col-span-2"
        {...bind('description')}
      />
      <Field label="Inclusions, one per line" as="textarea" {...bind('inclusions')} />
      <Field label="Image addresses, one per line" as="textarea" {...bind('images')} />
      <div className="sm:col-span-2">
        <button className="btn" disabled={busy}>
          Save package
        </button>
      </div>
    </form>
  );
}

export default function PackageForm() {
  const { id } = useParams();
  const destinations = useFetch('/destinations?limit=100');
  const existing = useFetch(id ? `/packages/${id}` : null);

  return (
    <>
      <PageHeader title={id ? 'Edit package' : 'Add package'} />
      <Loader request={destinations}>
        {({ items }) => {
          if (!items.length) {
            return (
              <Empty
                message="Add a destination first."
                to="/dashboard/destinations/new"
                action="Add destination"
              />
            );
          }
          if (!id) return <Form destinations={items} />;
          return (
            <Loader request={existing}>
              {(data) => <Form item={data.package} destinations={items} />}
            </Loader>
          );
        }}
      </Loader>
    </>
  );
}
