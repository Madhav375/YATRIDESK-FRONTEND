import { useSearchParams } from 'react-router-dom';
import { DestinationCard } from '../../components/Cards.jsx';
import Field from '../../components/Field.jsx';
import Pagination from '../../components/Pagination.jsx';
import { Empty, Loader } from '../../components/Status.jsx';
import useFetch from '../../hooks/useFetch.js';
import { query } from '../../utils/format.js';

const CATEGORIES = ['Beach', 'Mountain', 'Heritage', 'Wildlife', 'City', 'Spiritual'];
const MONTHS = ['March', 'September', 'October', 'November'];

export default function Destinations() {
  const [params, setParams] = useSearchParams();
  const filters = Object.fromEntries(params);
  const request = useFetch(`/destinations?${query({ ...filters, limit: 9 })}`);

  const update = (changes) =>
    setParams(query({ ...filters, page: '', ...changes }), { replace: true });

  return (
    <div className="container-page py-8">
      <h1>Destinations</h1>
      <div className="panel mt-5 grid gap-4 sm:grid-cols-3">
        <Field
          label="Search"
          placeholder="Name or state"
          value={filters.search || ''}
          onChange={(event) => update({ search: event.target.value })}
        />
        <Field
          label="Category"
          as="select"
          options={[['', 'All categories'], ...CATEGORIES]}
          value={filters.category || ''}
          onChange={(event) => update({ category: event.target.value })}
        />
        <Field
          label="Season starts or ends in"
          as="select"
          options={[['', 'Any month'], ...MONTHS]}
          value={filters.season || ''}
          onChange={(event) => update({ season: event.target.value })}
        />
      </div>

      <div className="mt-8">
        <Loader request={request}>
          {(data) =>
            data.items.length ? (
              <>
                <div className="card-grid">
                  {data.items.map((item) => (
                    <DestinationCard key={item._id} destination={item} />
                  ))}
                </div>
                <Pagination
                  page={data.page}
                  pages={data.pages}
                  onChange={(page) => update({ page: String(page) })}
                />
              </>
            ) : (
              <Empty message="No destinations match these filters. Try clearing one of them." />
            )
          }
        </Loader>
      </div>
    </div>
  );
}
