import { Link } from 'react-router-dom';
import { Picture } from '../../components/Cards.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import { Empty, Loader } from '../../components/Status.jsx';
import useFetch from '../../hooks/useFetch.js';
import { date } from '../../utils/format.js';

export default function Trips() {
  const request = useFetch('/trips');

  return (
    <>
      <PageHeader title="My trips" to="/dashboard/trips/new" action="Plan a trip" />
      <Loader request={request}>
        {({ items }) =>
          items.length ? (
            <div className="space-y-3">
              {items.map((trip) => (
                <Link
                  key={trip._id}
                  to={`/dashboard/trips/${trip._id}`}
                  className="flex gap-4 rounded-lg border border-line bg-white p-3 hover:border-pine"
                >
                  <div className="w-28 shrink-0">
                    <Picture images={trip.destinationId?.images} alt="" className="h-20 rounded" />
                  </div>
                  <div>
                    <h2 className="text-lg">{trip.title}</h2>
                    <p className="text-muted">{trip.destinationId?.name}</p>
                    <p>
                      {date(trip.startDate)} to {date(trip.endDate)}, {trip.travellers} traveller(s)
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <Empty
              message="You have not planned a trip yet."
              to="/dashboard/trips/new"
              action="Plan a trip"
            />
          )
        }
      </Loader>
    </>
  );
}
