import { useSearchParams } from 'react-router-dom';
import { PackageCard } from '../../components/Cards.jsx';
import Field from '../../components/Field.jsx';
import Pagination from '../../components/Pagination.jsx';
import { Empty, Loader } from '../../components/Status.jsx';
import useFetch from '../../hooks/useFetch.js';
import { query } from '../../utils/format.js';

export default function Packages() {
  const [params, setParams] = useSearchParams();
  const filters = Object.fromEntries(params);
  const request = useFetch(`/packages?${query({ ...filters, limit: 9 })}`);

  const update = (changes) =>
    setParams(query({ ...filters, page: '', ...changes }), { replace: true });
  const bind = (name) => ({
    value: filters[name] || '',
    onChange: (event) => update({ [name]: event.target.value }),
  });

  return (
    <div className="container-page py-8">
      <h1>Tours, stays and activities</h1>
      <div className="panel mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Search" placeholder="Package title" {...bind('search')} />
        <Field
          label="Type"
          as="select"
          options={[['', 'All types'], 'Tour', 'Hotel', 'Activity']}
          {...bind('type')}
        />
        <Field label="Highest price" type="number" min="0" step="500" {...bind('maxPrice')} />
        <Field
          label="Sort by"
          as="select"
          options={[
            ['', 'Newest'],
            ['priceLow', 'Price: low to high'],
            ['priceHigh', 'Price: high to low'],
          ]}
          {...bind('sort')}
        />
      </div>

      <div className="mt-8">
        <Loader request={request}>
          {(data) =>
            data.items.length ? (
              <>
                <div className="card-grid">
                  {data.items.map((item) => (
                    <PackageCard key={item._id} item={item} />
                  ))}
                </div>
                <Pagination
                  page={data.page}
                  pages={data.pages}
                  onChange={(page) => update({ page: String(page) })}
                />
              </>
            ) : (
              <Empty message="No packages match these filters." />
            )
          }
        </Loader>
      </div>
    </div>
  );
}
