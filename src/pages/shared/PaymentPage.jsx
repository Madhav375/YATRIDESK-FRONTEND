
import { useNavigate, useParams } from 'react-router-dom';
import { Badge, Loader } from '../../components/Status.jsx';
import useAction from '../../hooks/useAction.js';
import useFetch from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { date, money } from '../../utils/format.js';

const QR_SIZE = 29;

function isFinder(x, y, startX, startY) {
  const dx = x - startX;
  const dy = y - startY;

  if (dx < 0 || dx > 6 || dy < 0 || dy > 6) return false;

  return (
    dx === 0 ||
    dx === 6 ||
    dy === 0 ||
    dy === 6 ||
    (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4)
  );
}

function isReserved(x, y) {
  return (
    (x <= 7 && y <= 7) ||
    (x >= QR_SIZE - 8 && y <= 7) ||
    (x <= 7 && y >= QR_SIZE - 8)
  );
}

function makeQrPattern() {
  const matrix = [];

  for (let y = 0; y < QR_SIZE; y++) {
    const row = [];

    for (let x = 0; x < QR_SIZE; x++) {
      let filled = false;

      if (
        isFinder(x, y, 0, 0) ||
        isFinder(x, y, QR_SIZE - 7, 0) ||
        isFinder(x, y, 0, QR_SIZE - 7)
      ) {
        filled = true;
      } else if (!isReserved(x, y)) {
        const value = (x * 17 + y * 31 + x * y * 7) % 13;
        filled = value < 7;

        if (x === 6 || y === 6) {
          filled = (x + y) % 2 === 0;
        }
      }

      row.push(filled);
    }

    matrix.push(row);
  }

  return matrix;
}

const qrPattern = makeQrPattern();

function DemoQr() {
  return (
    <div className="mx-auto w-fit rounded-2xl border border-gray-200 bg-white p-5 shadow-md">
      <svg
        viewBox={`-2 -2 ${QR_SIZE + 4} ${QR_SIZE + 4}`}
        width="250"
        height="250"
        role="img"
        aria-label="Decorative non-scannable demo QR pattern"
        shapeRendering="crispEdges"
      >
        <rect
          x="-2"
          y="-2"
          width={QR_SIZE + 4}
          height={QR_SIZE + 4}
          fill="white"
        />

        {qrPattern.map((row, y) =>
          row.map((filled, x) =>
            filled ? (
              <rect
                key={`${x}-${y}`}
                x={x}
                y={y}
                width="1"
                height="1"
                fill="#111111"
              />
            ) : null
          )
        )}
      </svg>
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
                <p className="text-3xl font-bold">
                  {money(booking.total)}
                </p>
              </div>
            </div>

            <div className="panel mt-5 text-center">
              <h2>Scan to Pay</h2>
              <p className="mt-1 text-muted">
                Demo QR payment preview
              </p>

              <div className="my-5">
                <DemoQr />
              </div>

              <p className="font-semibold">
                DEMO QR – NOT SCANNABLE
              </p>

              <p className="mt-2 text-muted">
                This is an illustrative QR design only. It contains no
                payment information and cannot collect money.
              </p>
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
                  {busy ? 'Processing...' : 'Complete Test Payment'}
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
