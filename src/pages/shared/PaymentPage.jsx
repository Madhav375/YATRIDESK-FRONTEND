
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
  const [upiId, setUpiId] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardType, setCardType] = useState('Visa');
  const [bank, setBank] = useState('');
  const [error, setError] = useState('');

  const methods = [
    { id: 'upi', title: 'UPI', description: 'Pay using UPI' },
    { id: 'card', title: 'Card', description: 'Pay using card' },
    {
      id: 'netbanking',
      title: 'Net Banking',
      description: 'Pay through net banking',
    },
  ];

  const completePayment = async (booking) => {
    setError('');

    if (method === 'upi' && !upiId.trim()) {
      setError('Please enter a sample UPI ID.');
      return;
    }

    if (method === 'card' && !cardName.trim()) {
      setError('Please enter a cardholder display name.');
      return;
    }

    if (method === 'netbanking' && !bank) {
      setError('Please select a bank.');
      return;
    }

    const saved = await run(
      () =>
        api.post(`/bookings/${booking._id}/pay`, {
          outcome: 'success',
        }),
      'Payment successful'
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

        const travellerCount = Array.isArray(booking.travellers)
          ? booking.travellers.length
          : 1;

        const unitPrice = Number(booking.unitPrice || 0);

        return (
          <div className="mx-auto max-w-3xl">
            <h1>Secure Checkout</h1>
            <p className="mt-1 text-muted">
              Review your booking and complete your payment.
            </p>

            {/* Booking Details */}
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

            {/* Payment Method Selection */}
            <div className="panel mt-5">
              <h2>Payment method</h2>
              <p className="mt-1 text-muted">
                Select your preferred payment method.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {methods.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={alreadyPaid || !canPay}
                    aria-pressed={method === item.id}
                    onClick={() => {
                      setMethod(item.id);
                      setError('');
                    }}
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
            </div>

            {/* UPI Details */}
            {method === 'upi' && (
              <div className="panel mt-5">
                <h2>UPI Details</h2>
                <p className="mt-1 text-muted">
                  Enter a sample UPI ID for this demonstration.
                </p>

                <label className="mt-4 block font-semibold">
                  Sample UPI ID
                </label>

                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="traveller@demo"
                  className="mt-2 w-full rounded-lg border border-gray-300 p-3"
                />

                <p className="mt-2 text-sm text-muted">
                  Use a fictional sample ID only. Do not enter a real payment address.
                </p>
              </div>
            )}

            {/* Card Details */}
            {method === 'card' && (
              <div className="panel mt-5">
                <h2>Card Details</h2>
                <p className="mt-1 text-muted">
                  Enter display information for the demonstration.
                </p>

                <label className="mt-4 block font-semibold">
                  Cardholder Name
                </label>

                <input
                  type="text"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="Enter sample cardholder name"
                  className="mt-2 w-full rounded-lg border border-gray-300 p-3"
                />

                <label className="mt-4 block font-semibold">
                  Card Type
                </label>

                <select
                  value={cardType}
                  onChange={(e) => setCardType(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-gray-300 p-3"
                >
                  <option value="Visa">Visa</option>
                  <option value="Mastercard">Mastercard</option>
                  <option value="RuPay">RuPay</option>
                </select>

                <p className="mt-2 text-sm text-muted">
                  No actual card number, expiry date or CVV is needed.
                </p>
              </div>
            )}

            {/* Net Banking Details */}
            {method === 'netbanking' && (
              <div className="panel mt-5">
                <h2>Net Banking Details</h2>
                <p className="mt-1 text-muted">
                  Select a bank for the demonstration.
                </p>

                <label className="mt-4 block font-semibold">
                  Select Bank
                </label>

                <select
                  value={bank}
                  onChange={(e) => setBank(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-gray-300 p-3"
                >
                  <option value="">Choose your bank</option>
                  <option value="SBI">State Bank of India</option>
                  <option value="HDFC">HDFC Bank</option>
                  <option value="ICICI">ICICI Bank</option>
                  <option value="Axis">Axis Bank</option>
                  <option value="PNB">Punjab National Bank</option>
                  <option value="Kotak">Kotak Mahindra Bank</option>
                </select>

                <p className="mt-2 text-sm text-muted">
                  No banking login details or passwords are required.
                </p>
              </div>
            )}

            {/* Price Summary */}
            <div className="panel mt-5">
              <h2>Price summary</h2>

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
                  <span className="font-semibold">Total amount</span>
                  <span className="text-2xl font-bold">
                    {money(booking.total)}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Buttons */}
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
