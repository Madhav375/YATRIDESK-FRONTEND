import { useParams } from 'react-router-dom';
import ConfirmButton from '../../components/ConfirmButton.jsx';
import Field from '../../components/Field.jsx';
import { Badge, Loader } from '../../components/Status.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import useAction from '../../hooks/useAction.js';
import useFetch from '../../hooks/useFetch.js';
import useForm from '../../hooks/useForm.js';
import { api } from '../../services/api.js';
import { date, money, today } from '../../utils/format.js';

function Payment({ booking, onDone }) {
  const { busy, run } = useAction();

  const pay = (outcome) =>
    run(async () => {
      const data = await api.post(`/bookings/${booking._id}/pay`, { outcome });
      if (outcome === 'failure') throw new Error(data.message);
    }, 'Test payment successful').finally(onDone);

  return (
    <div className="panel mt-6 border-marigold">
      <h2>Test payment</h2>
      <p className="mt-1 text-muted">
        This is a simulation. No money moves and no card details are asked for or stored.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn" disabled={busy} onClick={() => pay('success')}>
          Pay {money(booking.total)} (test)
        </button>
        <button type="button" className="btn-light" disabled={busy} onClick={() => pay('failure')}>
          Simulate a failed payment
        </button>
      </div>
    </div>
  );
}

function ReviewForm({ bookingId, onDone }) {
  const { busy, run } = useAction();
  const { values, bind } = useForm({ rating: '5', comment: '' });

  const submit = async (event) => {
    event.preventDefault();
    const saved = await run(
      () => api.post('/reviews', { ...values, bookingId }),
      'Review published'
    );
    if (saved) onDone();
  };

  return (
    <form onSubmit={submit} className="panel mt-6 space-y-3">
      <h2>Review this trip</h2>
      <Field label="Rating" as="select" options={['5', '4', '3', '2', '1']} {...bind('rating')} />
      <Field label="Comment" as="textarea" required minLength={5} {...bind('comment')} />
      <button className="btn" disabled={busy}>
        Publish review
      </button>
    </form>
  );
}

export default function BookingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { busy, run } = useAction();
  const request = useFetch(`/bookings/${id}`);

  const change = async (path, body, message) => {
    await run(() => api.patch(`/bookings/${id}/${path}`, body), message);
    request.reload();
  };

  return (
    <Loader request={request}>
      {({ booking, review }) => {
        const open = ['pending', 'confirmed'].includes(booking.status);
        const isTraveller = user.role === 'traveller';
        const ended = booking.endDate.slice(0, 10) <= today();
        const details = [
          ['Travel dates', `${date(booking.startDate)} to ${date(booking.endDate)}`],
          ['Traveller account', `${booking.userId?.name} (${booking.userId?.email})`],
          ['Travel partner', booking.providerId?.companyName || booking.providerId?.name],
          ['Contact phone', booking.contactPhone],
          ['Special requests', booking.requests || 'None'],
          ['Price', `${money(booking.unitPrice)} x ${booking.travellers.length}`],
          ['Total', money(booking.total)],
          ['Payment reference', booking.paymentRef || 'Not available'],
        ];

        return (
          <>
            <h1>Booking {booking.bookingRef}</h1>
            <p className="text-muted">{booking.packageTitle}</p>
            <p className="mt-3 flex gap-2">
              <Badge value={booking.status} />
              <Badge value={booking.paymentStatus} />
            </p>

            <dl className="panel mt-5 grid gap-4 sm:grid-cols-2">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-muted">{label}</dt>
                  <dd className="font-semibold break-words">{value}</dd>
                </div>
              ))}
              <div className="sm:col-span-2">
                <dt className="text-muted">Travellers</dt>
                <dd className="font-semibold">
                  {booking.travellers.map((person) => `${person.name} (${person.age})`).join(', ')}
                </dd>
              </div>
            </dl>

            {isTraveller && open && booking.paymentStatus !== 'paid' && (
              <Payment booking={booking} onDone={request.reload} />
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              {isTraveller && open && booking.startDate.slice(0, 10) > today() && (
                <ConfirmButton
                  label="Cancel booking"
                  message="A paid test amount will be marked as refunded."
                  onConfirm={() => change('cancel', {}, 'Booking cancelled')}
                />
              )}
              {!isTraveller && booking.status === 'pending' && (
                <>
                  <button
                    type="button"
                    className="btn"
                    disabled={busy || booking.paymentStatus !== 'paid'}
                    onClick={() => change('status', { status: 'confirmed' }, 'Booking confirmed')}
                  >
                    Confirm booking
                  </button>
                  <ConfirmButton
                    label="Reject booking"
                    message="The traveller will see this request as rejected."
                    onConfirm={() => change('status', { status: 'rejected' }, 'Booking rejected')}
                  />
                </>
              )}
              {!isTraveller && booking.status === 'confirmed' && (
                <>
                  <button
                    type="button"
                    className="btn"
                    disabled={busy || !ended}
                    onClick={() => change('status', { status: 'completed' }, 'Marked as completed')}
                  >
                    Mark completed
                  </button>
                  <ConfirmButton
                    label="Cancel booking"
                    message="A paid test amount will be marked as refunded."
                    onConfirm={() => change('status', { status: 'cancelled' }, 'Booking cancelled')}
                  />
                </>
              )}
            </div>
            {!isTraveller && booking.status === 'pending' && booking.paymentStatus !== 'paid' && (
              <p className="mt-2 text-muted">
                You can confirm after the traveller completes payment.
              </p>
            )}
            {!isTraveller && booking.status === 'confirmed' && !ended && (
              <p className="mt-2 text-muted">You can mark this completed after the travel dates.</p>
            )}

            {isTraveller && booking.status === 'completed' && !review && (
              <ReviewForm bookingId={booking._id} onDone={request.reload} />
            )}
            {review && (
              <div className="panel mt-6">
                <h2>Review: {review.rating}/5</h2>
                <p>{review.comment}</p>
              </div>
            )}
          </>
        );
      }}
    </Loader>
  );
}
