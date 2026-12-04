
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Badge, Loader } from '../../components/Status.jsx';
import useAction from '../../hooks/useAction.js';
import useFetch from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { date, money } from '../../utils/format.js';

const RAZORPAY_SCRIPT =
  'https://checkout.razorpay.com/v1/checkout.js';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT;
    script.async = true;

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}

export default function PaymentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const request = useFetch(`/bookings/${id}`);
  const { busy, run } = useAction();

  const [error, setError] = useState('');

  const completePayment = async (booking) => {
    setError('');

    const loaded = await loadRazorpayScript();

    if (!loaded) {
      setError('Unable to load Razorpay Checkout. Please try again.');
      return;
    }

    const orderResponse = await run(
      () => api.post(`/bookings/${booking._id}/pay`, {}),
      'Payment order created'
    );

    if (!orderResponse) return;

    const order = orderResponse.data || orderResponse;

    if (!order.keyId || !order.orderId) {
      setError('Could not create the payment order. Please try again.');
      return;
    }

    const checkout = new window.Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      name: 'YatraDesk',
      description: `Booking ${booking.bookingRef}`,
      order_id: order.orderId,

      handler: async (paymentResponse) => {
        const verified = await run(
          () =>
            api.post(`/bookings/${booking._id}/verify-payment`, {
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
            }),
          'Payment verified successfully'
        );

        if (verified) {
          navigate(`/dashboard/bookings/${booking._id}`);
        }
      },

      modal: {
        ondismiss: () => {
          setError(
            'Payment window closed. Your booking has not been marked as paid.'
          );
        },
      },

      theme: {
        color: '#d97706',
      },
    });

    checkout.on('payment.failed', (response) => {
      setError(
        response.error?.description ||
          'Payment was not completed. You can try again.'
      );
    });

    checkout.open();
  };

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
              Review your booking and complete your payment securely.
            </p>

            {/* BOOKING DETAILS */}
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

            {/* PRICE SUMMARY */}
            <div className="panel mt-5">
              <h2>Price Summary</h2>

              <div className="mt-4 space-y-3">
                <div className="flex justify-between gap-3">
                  <span className="text-muted">
                    Package price per traveller
                  </span>
                  <span>{money(unitPrice)}</span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-muted">Travellers</span>
                  <span>× {travellerCount}</span>
                </div>

                <div className="flex justify-between gap-3 border-t pt-3">
                  <span className="font-semibold">Total Amount</span>
                  <span className="text-2xl font-bold">
                    {money(booking.total)}
                  </span>
                </div>
              </div>
            </div>

            {/* PAYMENT ACTIONS */}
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
                {error && (
                  <p className="text-sm text-red-600">{error}</p>
                )}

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
                    : `Pay Now - ${money(booking.total)}`}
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
          </div>
        );
      }}
    </Loader>
  );
}
