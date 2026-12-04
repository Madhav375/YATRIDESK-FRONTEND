
import { useNavigate, useParams } from 'react-router-dom';
import { Badge, Loader } from '../../components/Status.jsx';
import useAction from '../../hooks/useAction.js';
import useFetch from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { date, money } from '../../utils/format.js';

const qrPattern = [
  1,1,1,1,1,0,1,0,1,1,1,
  1,0,0,0,1,1,0,1,0,0,1,
  1,0,1,0,1,0,1,1,1,0,1,
  1,0,0,0,1,1,0,0,1,0,1,
  1,1,1,1,1,0,1,0,1,1,1,
  0,1,0,1,0,1,0,1,0,1,0,
  1,0,1,1,1,0,1,1,0,1,1,
  0,1,0,0,1,1,0,1,1,0,0,
  1,1,1,0,1,0,1,0,1,1,0,
  1,0,0,1,0,1,1,1,0,0,1,
  1,1,1,0,1,0,0,1,1,1,0,
];

function DemoQr() {
  return (
    <div className="mx-auto w-fit rounded-xl border bg-white p-4">
      <div
        className="grid grid-cols-11 gap-1"
        style={{ width: 198 }}
        aria-label="Decorative demo QR pattern"
      >
        {qrPattern.map((cell, index) => (
          <div
            key={index}
            className={`aspect-square rounded-sm ${
              cell ? 'bg-black' : 'bg-white'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default function PaymentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const request = useFetch(`/bookings/${id}`);
  const { busy, run } = useAction();

  const completePayment = async (booking) => {
    const saved = await run(
      () => api.post(`/bookings/${booking._id}/pay`, { outcome: 'success' }),
      'Test payment successful'
    );

    if (saved) {
      navigate(`/dashboard/bookings/${booking._id}`);
    }
  };

  return (
    <Loader request={request}>
      {({ booking }) => {
        const alreadyPaid = booking.paymentStatus === 'paid';
        const canPay = ['pending', 'confirmed'].includes(booking.status);

        return (
          <div className="mx-auto max-w-2xl">
            <h1>Demo Payment</h1>
            <p className="mt-1 text-muted">
              This is a test-only payment screen. No real money is collected.
            </p>

            <div className="panel mt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2>Booking summary</h2>
                <Badge value={booking.paymentStatus} />
              </div>

              <div>
                <p className="text-muted">Booking reference</p>
                <p className="font-semibold">{booking.bookingRef}</p>
              </div>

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

              <div className="border-t pt-4">
                <p className="text-muted">Total booking amount</p>
                <p className="text-3xl font-bold">{money(booking.total)}</p>
              </div>
            </div>

            <div className="panel mt-5 text-center">
              <h2>Demo QR code</h2>
              <p className="mt-1 text-muted">
                Illustrative pattern only
              </p>

              <div className="my-5">
                <DemoQr />
              </div>

              <p className="font-semibold">
                NOT SCANNABLE – NO REAL PAYMENT
              </p>
              <p className="mt-2 text-muted">
                This QR-style image does not contain payment information.
                Do not scan it. No UPI or bank transaction will take place.
              </p>
            </div>

            {alreadyPaid ? (
              <div className="panel mt-5">
                <p className="font-semibold">This booking is already marked as paid.</p>
                <button
                  type="button"
                  className="btn mt-4"
                  onClick={() => navigate(`/dashboard/bookings/${booking._id}`)}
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
                  {busy ? 'Processing...' : 'Complete Test Payment'}
                </button>

                <button
                  type="button"
                  className="btn btn-secondary w-full"
                  disabled={busy}
                  onClick={() => navigate(`/dashboard/bookings/${booking._id}`)}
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
