import { DestinationCard } from '../../components/Cards.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import { Empty, Loader } from '../../components/Status.jsx';
import useFetch from '../../hooks/useFetch.js';

export default function Saved() {
  const request = useFetch('/destinations/saved');

  return (
    <>
      <PageHeader title="Saved destinations" />
      <Loader request={request}>
        {({ items }) =>
          items.length ? (
            <div className="card-grid">
              {items.map((item) => (
                <DestinationCard key={item._id} destination={item} />
              ))}
            </div>
          ) : (
            <Empty
              message="Destinations you save will appear here."
              to="/destinations"
              action="Explore destinations"
            />
          )
        }
      </Loader>
    </>
  );
}
