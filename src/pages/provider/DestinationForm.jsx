import { useNavigate, useParams } from 'react-router-dom';
import Field from '../../components/Field.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import { Loader } from '../../components/Status.jsx';
import useAction from '../../hooks/useAction.js';
import useFetch from '../../hooks/useFetch.js';
import useForm from '../../hooks/useForm.js';
import { api } from '../../services/api.js';

const CATEGORIES = ['Beach', 'Mountain', 'Heritage', 'Wildlife', 'City', 'Spiritual'];

function Form({ destination }) {
  const navigate = useNavigate();
  const { busy, run } = useAction();
  const { values, bind } = useForm({
    name: destination?.name || '',
    location: destination?.location || '',
    category: destination?.category || CATEGORIES[0],
    bestSeason: destination?.bestSeason || '',
    description: destination?.description || '',
    images: destination?.images?.join('\n') || '',
  });

  const submit = async (event) => {
    event.preventDefault();
    const saved = await run(
      () =>
        destination
          ? api.put(`/destinations/${destination._id}`, values)
          : api.post('/destinations', values),
      'Destination saved'
    );
    if (saved) navigate('/dashboard/destinations');
  };

  return (
    <form onSubmit={submit} className="panel grid gap-4 sm:grid-cols-2">
      <Field label="Name" required {...bind('name')} />
      <Field label="State or country" required {...bind('location')} />
      <Field label="Category" as="select" options={CATEGORIES} {...bind('category')} />
      <Field
        label="Best time to visit"
        required
        placeholder="October to March"
        {...bind('bestSeason')}
      />
      <Field
        label="Description (30+ characters)"
        as="textarea"
        required
        minLength={30}
        className="sm:col-span-2"
        {...bind('description')}
      />
      <Field
        label="Destination photo URLs, one per line (optional)"
        as="textarea"
        placeholder="https://example.com/destination-photo.jpg"
        className="sm:col-span-2"
        {...bind('images')}
      />
      <div className="sm:col-span-2">
        <button className="btn" disabled={busy}>
          Save destination
        </button>
      </div>
    </form>
  );
}

export default function DestinationForm() {
  const { id } = useParams();
  const request = useFetch(id ? `/destinations/${id}` : null);

  return (
    <>
      <PageHeader title={id ? 'Edit destination' : 'Add destination'} />
      {id ? (
        <Loader request={request}>{(data) => <Form destination={data.destination} />}</Loader>
      ) : (
        <Form />
      )}
    </>
  );
}
