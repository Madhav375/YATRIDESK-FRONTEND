import { Link, useParams } from 'react-router-dom';
import { Picture } from '../../components/Cards.jsx';
import { Loader } from '../../components/Status.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import { date, money } from '../../utils/format.js';

export default function PackageDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const request = useFetch(`/packages/${id}`);

  return (
    <div className="container-page py-8">
      <Loader request={request}>
        {({ package: item, reviews, rating }) => (
          <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
            <div>
              <Picture images={item.images} alt={item.title} className="h-64 rounded-lg sm:h-80" />
              <h1 className="mt-6">{item.title}</h1>
              <p className="text-muted">
                {item.type} in{' '}
                <Link className="link" to={`/destinations/${item.destinationId?._id}`}>
                  {item.destinationId?.name}
                </Link>
                , offered by {item.providerId?.companyName || item.providerId?.name}
              </p>
              <p className="mt-4 text-lg">{item.description}</p>

              <h2 className="mt-8">What is included</h2>
              <ul className="mt-2 list-disc pl-5">
                {item.inclusions.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>

              <h2 className="mt-8">
                Reviews {reviews.length > 0 && `(${rating} out of 5, ${reviews.length})`}
              </h2>
              {reviews.length === 0 && <p className="mt-2 text-muted">No reviews yet.</p>}
              {reviews.map((review) => (
                <article key={review._id} className="mt-3 border-t border-line pt-3">
                  <p className="font-semibold">
                    {review.userId?.name}, rated {review.rating}/5
                  </p>
                  <p>{review.comment}</p>
                </article>
              ))}
            </div>

            <aside className="panel h-fit">
              <p>
                <strong className="text-3xl">{money(item.price)}</strong>
                <span className="text-muted"> per person</span>
              </p>
              <dl className="mt-4 space-y-2">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Duration</dt>
                  <dd>{item.durationDays} day(s)</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Seats per date</dt>
                  <dd>{item.capacity}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Available</dt>
                  <dd className="text-right">
                    {date(item.availableFrom)} to {date(item.availableTo)}
                  </dd>
                </div>
              </dl>
              {(!user || user.role === 'traveller') && (
                <Link className="btn mt-5 w-full" to={`/book/${item._id}`}>
                  Request booking
                </Link>
              )}
              {user && user.role !== 'traveller' && (
                <p className="mt-5 text-muted">Bookings are made from traveller accounts.</p>
              )}
            </aside>
          </div>
        )}
      </Loader>
    </div>
  );
}
