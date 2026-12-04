import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DestinationCard, PackageCard } from '../../components/Cards.jsx';
import { Empty, Loader } from '../../components/Status.jsx';
import useFetch from '../../hooks/useFetch.js';

const CATEGORIES = ['Beach', 'Mountain', 'Heritage', 'Wildlife', 'City', 'Spiritual'];

export default function Home() {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const destinations = useFetch('/destinations?limit=6');
  const packages = useFetch('/packages?limit=3&sort=priceLow');

  const submit = (event) => {
    event.preventDefault();
    navigate(`/destinations?search=${encodeURIComponent(search.trim())}`);
  };

  return (
    <>
      <section className="bg-pine text-white">
        <div className="container-page grid items-center gap-10 py-14 lg:grid-cols-2">
          <div>
            <h1 className="text-4xl leading-tight sm:text-5xl">
              Plan the days, then book the stay
            </h1>
            <p className="mt-4 max-w-md text-lg text-white/85">
              Find a destination, build a day-by-day itinerary and send booking requests to travel
              partners from one place.
            </p>
            <form onSubmit={submit} className="mt-7 flex max-w-md gap-2">
              <input
                className="input mt-0"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search Goa, Kerala, Jaipur"
                aria-label="Search destinations"
              />
              <button type="submit" className="btn-accent">
                Search
              </button>
            </form>
            <div className="mt-5 flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <Link
                  key={category}
                  to={`/destinations?category=${category}`}
                  className="rounded-full border border-white/40 px-3 py-1 hover:bg-white hover:text-pine"
                >
                  {category}
                </Link>
              ))}
            </div>
          </div>
          <img
            src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85"
            alt="Mountain landscape"
            className="hidden w-full rounded-t-[10rem] rounded-b-lg lg:block"
          />
        </div>
      </section>

      <section className="container-page pt-12">
        <div className="mb-5 flex items-baseline justify-between">
          <h2 className="text-2xl">Places to start with</h2>
          <Link to="/destinations" className="link">
            All destinations
          </Link>
        </div>
        <Loader request={destinations}>
          {({ items }) =>
            items.length ? (
              <div className="card-grid">
                {items.map((item) => (
                  <DestinationCard key={item._id} destination={item} />
                ))}
              </div>
            ) : (
              <Empty message="No destinations have been added yet. Please check back soon." />
            )
          }
        </Loader>
      </section>

      <section className="container-page pt-14">
        <div className="mb-5 flex items-baseline justify-between">
          <h2 className="text-2xl">Easy on the budget</h2>
          <Link to="/packages" className="link">
            All packages
          </Link>
        </div>
        <Loader request={packages}>
          {({ items }) =>
            items.length ? (
              <div className="card-grid">
                {items.map((item) => (
                  <PackageCard key={item._id} item={item} />
                ))}
              </div>
            ) : (
              <Empty message="No packages are published yet." />
            )
          }
        </Loader>
      </section>
    </>
  );
}
