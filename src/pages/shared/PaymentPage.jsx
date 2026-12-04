
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Badge, Loader } from '../../components/Status.jsx';
import useAction from '../../hooks/useAction.js';
import useFetch from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { date, money } from '../../utils/format.js';

export default function PaymentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const request = useFetch(`/bookings/${id}`);
  const { busy, run } = useAction();

  const [method, setMethod] = useState('upi');

  const completePayment = async (booking) => {
    const saved = await run(
      () => api.post(`/bookings/${booking._id}/pay`, {
        outcome: 'success',
      }),
      'Test payment successful'
    );

    if (saved) {
      navigate(`/dashboard/bookings/${booking._id}`);
    }
  };

  const methods = [
    { id: 'upi', title: 'UPI', description: 'Demo UPI payment' },
    { id: 'card', title: 'Card', description: 'Demo card payment' },
    {
      id: 'netbanking',
      title: 'Net Banking',
      description: 'Demo banking payment',
    },
  ];

  return (
    <Loader request={request}>
      {({ booking }) => {
        const alreadyPaid = booking.paymentStatus === 'paid';
        const canPay = ['pending', 'confirmed'].includes(booking.status);
        const travellerCount = Array.isArray(booking.travellers)
          ? booking.travellers.length
          : 1;
        const unitPrice = Number(booking.unitPrice || 0);

        return (
          <div className="mx-auto max-w-3xl">
            <h1>Secure Checkout</h1>
            <p className="mt-1 text-muted">
              Review your booking and complete the demo payment.
            </p>

            <div className="panel mt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-muted">Booking reference</p>
                  <h2 className="font-bold">{booking.bookingRef}</h2>
                </div>
                <Badge value={booking.paymentStatus} />
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-muted">Package</p>
                  <p className="font-semibold">{booking.packageTitle}</p>
                </div>

                <div>
                  <p className="text-muted">Traveller</p>
                  <p className="font-semibold">
                    {booking.userId?.name || 'Traveller'}
                  </p>
                </div>

                <div>
                  <p className="text-muted">Travel dates</p>
                  <p className="font-semibold">
                    {date(booking.startDate)} to {date(booking.endDate)}
                  </p>
                </div>

                <div>
                  <p className="text-muted">Number of travellers</p>
                  <p className="font-semibold">{travellerCount}</p>
                </div>
              </div>
            </div>

            <div className="panel mt-5">
              <h2>Payment method</h2>
              <p className="mt-1 text-muted">
                Choose a method for this demo checkout.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {methods.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={alreadyPaid || !canPay}
                    aria-pressed={method === item.id}
                    onClick={() => setMethod(item.id)}
                    className={`rounded-lg border p-4 text-left transition ${
                      method === item.id
                        ? 'border-marigold bg-marigold'
                        : 'border-gray-300'
                    }`}
                  >
                    <p className="font-semibold">{item.title}</p>
                    <p className="mt-1 text-sm text-muted">
                      {item.description}
                    </p>
                    {method === item.id && (
                      <p className="mt-2 text-sm font-semibold">
                        Selected
                      </p>
                    )}
                  </button>
                ))}
              </div>

              <p className="mt-3 text-sm text-muted">
                These options are for display only. No card, UPI, or bank
                details are required or collected.
              </p>
            </div>

            <div className="panel mt-5">
              <h2>Price summary</h2>

              <div className="mt-4 space-y-3">
                <div className="flex justify-between gap-3">
                  <span className="text-muted">Package price per traveller</span>
                  <span>{money(unitPrice)}</span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-muted">Travellers</span>
                  <span>× {travellerCount}</span>
                </div>

                <div className="flex justify-between gap-3 border-t pt-3">
                  <span className="font-semibold">Total amount</span>
                  <span className="text-2xl font-bold">
                    {money(booking.total)}
                  </span>
                </div>
              </div>
            </div>

            {alreadyPaid ? (
              <div className="panel mt-5">
                <p className="font-semibold">
                  This booking is already marked as paid.
                </p>
                <button
                  type="button"
                  className="btn mt-4"
                  onClick={() =>
                    navigate(`/dashboard/bookings/${booking._id}`)
                  }
                >
                  Back to booking
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {!canPay && (
                  <p className="text-muted">
                    This booking is not currently eligible for payment.
                  </p>
                )}

                <button
                  type="button"
                  className="btn w-full"
                  disabled={busy || !canPay}
                  onClick={() => completePayment(booking)}
                >
                  {busy
                    ? 'Processing...'
                    : `Complete Test Payment - ${money(booking.total)}`}
                </button>

                <button
                  type="button"
                  className="btn btn-secondary w-full"
                  disabled={busy}
                  onClick={() =>
                    navigate(`/dashboard/bookings/${booking._id}`)
                  }
                >
                  Back to booking
                </button>
              </div>
            )}

            <p className="mt-4 text-center text-sm text-muted">
              Demo payment only. No real money will be collected.
            </p>
          </div>
        );
      }}
    </Loader>
  );
}
