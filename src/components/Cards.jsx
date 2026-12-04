import { Link } from 'react-router-dom';
import { FALLBACK_IMAGE, money } from '../utils/format.js';

export function Picture({ images, alt, className }) {
  return (
    <img
      className={`w-full object-cover ${className}`}
      src={images?.[0] || FALLBACK_IMAGE}
      alt={alt}
      onError={(event) => {
        event.currentTarget.onerror = null;
        event.currentTarget.src = FALLBACK_IMAGE;
      }}
    />
  );
}

export function DestinationCard({ destination }) {
  return (
    <Link to={`/destinations/${destination._id}`} className="group block">
      <Picture images={destination.images} alt={destination.name} className="h-52 rounded-lg" />
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <h3 className="text-lg group-hover:underline">{destination.name}</h3>
        <span className="text-sm font-semibold text-pine">{destination.category}</span>
      </div>
      <p className="text-muted">{destination.location}</p>
      <p className="text-sm text-muted">Best time: {destination.bestSeason}</p>
    </Link>
  );
}

export function PackageCard({ item }) {
  return (
    <Link
      to={`/packages/${item._id}`}
      className="flex flex-col overflow-hidden rounded-lg border border-line bg-white hover:border-pine"
    >
      <Picture images={item.images} alt={item.title} className="h-40" />
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg">{item.title}</h3>
        <p className="text-muted">
          {item.type} in {item.destinationId?.name}, {item.durationDays}{' '}
          {item.durationDays === 1 ? 'day' : 'days'}
        </p>
        <p className="mt-auto pt-3">
          <strong className="text-xl">{money(item.price)}</strong>
          <span className="text-muted"> per person</span>
        </p>
      </div>
    </Link>
  );
}
