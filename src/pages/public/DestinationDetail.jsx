import { Link, useParams } from 'react-router-dom';
import { PackageCard, Picture } from '../../components/Cards.jsx';
import { Empty, Loader } from '../../components/Status.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import useAction from '../../hooks/useAction.js';
import useFetch from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';

export default function DestinationDetail() {
  const { id } = useParams();
  const { user, setUser } = useAuth();
  const { busy, run } = useAction();
  const request = useFetch(`/destinations/${id}`);

  const saved = user?.savedDestinations?.includes(id);

  const toggleSave = () =>
    run(
      async () => {
        const data = await api.post(`/destinations/${id}/save`);
        setUser(data.user);
      },
      saved ? 'Removed from saved' : 'Destination saved'
    );

  return (
    <div className="container-page py-8">
      <Loader request={request}>
        {({ destination, packages }) => (
          <>
            <Picture
              images={destination.images}
              alt={destination.name}
              className="h-64 rounded-lg sm:h-96"
            />
            <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_280px]">
              <div>
                <h1>{destination.name}</h1>
                <p className="text-muted">{destination.location}</p>
                <p className="mt-4 max-w-2xl text-lg">{destination.description}</p>
              </div>
              <div className="panel h-fit">
                <dl>
                  <dt className="text-muted">Category</dt>
                  <dd className="font-semibold">{destination.category}</dd>
                  <dt className="mt-3 text-muted">Best time to visit</dt>
                  <dd className="font-semibold">{destination.bestSeason}</dd>
                </dl>
                {user?.role === 'traveller' && (
                  <div className="mt-5 flex flex-col gap-2">
                    <Link className="btn" to={`/dashboard/trips/new?destination=${id}`}>
                      Plan a trip here
                    </Link>
                    <button
                      type="button"
                      className="btn-light"
                      disabled={busy}
                      onClick={toggleSave}
                    >
                      {saved ? 'Remove from saved' : 'Save destination'}
                    </button>
                  </div>
                )}
                {!user && (
                  <p className="mt-5">
                    <Link className="link" to="/login">
                      Log in
                    </Link>{' '}
                    to plan a trip here.
                  </p>
                )}
              </div>
            </div>

            <h2 className="mt-12 mb-5 text-2xl">Packages in {destination.name}</h2>
            {packages.length ? (
              <div className="card-grid">
                {packages.map((item) => (
                  <PackageCard key={item._id} item={{ ...item, destinationId: destination }} />
                ))}
              </div>
            ) : (
              <Empty message="No packages for this destination yet." />
            )}
          </>
        )}
      </Loader>
    </div>
  );
}
