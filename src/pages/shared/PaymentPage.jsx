
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Badge, Loader } from '../../components/Status.jsx';
import useAction from '../../hooks/useAction.js';
import useFetch from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { date, money } from '../../utils/format.js';

const inputClass =
  'mt-2 w-full rounded-lg border border-gray-300 p-3';

function SampleQR() {
  const size = 21;

  const isFinder = (r, c, sr, sc) => {
    const dr = r - sr;
    const dc = c - sc;
    if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return null;
    return (
      dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
      (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
    );
  };

  return (
    <div className="mx-auto w-fit rounded-xl border bg-white p-3">
      <div
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${size}, 8px)`,
          gap: '2px',
        }}
      >
        {Array.from({ length: size * size }, (_, index) => {
          const r = Math.floor(index / size);
          const c = index % size;

          const finder =
            isFinder(r, c, 0, 0) ??
            isFinder(r, c, 0, 14) ??
            isFinder(r, c, 14, 0);

          const dark =
            finder !== null
              ? finder
              : ((r * 7 + c * 11 + r * c) % 5 < 2);

          return (
            <div
              key={index}
              style={{
                width: 8,
                height: 8,
                background: dark ? '#111827' : '#ffffff',
              }}
            />
          );
        })}
      </div>
      <p className="mt-3 text-center text-xs font-bold text-gray-700">
        SAMPLE QR
      </p>
    </div>
  );
}

export default function PaymentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const request = useFetch(`/bookings/${id}`);
  const { busy, run } = useAction();

  const [method, setMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [upiApp, setUpiApp] = useState('Google Pay');
  const [cardName, setCardName] = useState('');
  const [cardType, setCardType] = useState('Visa');
  const [cardCategory, setCardCategory] = useState('Debit Card');
  const [cardBank, setCardBank] = useState('');
  const [bank, setBank] = useState('');
  const [error, setError] = useState('');

  const methods = [
    { id: 'upi', title: 'UPI', description: 'Pay using UPI' },
    { id: 'card', title: 'Card', description: 'Credit or debit card' },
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

    if (method === 'card' && (!cardName.trim() || !cardBank)) {
      setError('Please enter the cardholder name and select a bank.');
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
                      <p className="mt-2 text-sm font-semibold">Selected</p>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* UPI */}
            {method === 'upi' && (
              <div className="panel mt-5">
                <h2>UPI Payment</h2>
                <p className="mt-1 text-muted">
                  Choose a UPI app and enter a fictional sample ID.
                </p>

                <label className="mt-4 block font-semibold">
                  Select UPI App
                </label>
                <select
                  value={upiApp}
                  onChange={(e) => setUpiApp(e.target.value)}
                  className={inputClass}
                >
                  <option>Google Pay</option>
                  <option>PhonePe</option>
                  <option>Paytm</option>
                </select>

                <label className="mt-4 block font-semibold">
                  Sample UPI ID
                </label>
                <input
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="traveller@demo"
                  className={inputClass}
                />

                <div className="mt-6 rounded-xl border p-5 text-center">
                  <h3 className="font-semibold">Scan QR Code</h3>
                  <p className="mb-4 mt-1 text-sm text-muted">
                    Sample checkout QR visual
                  </p>
                  <SampleQR />
                  <p className="mt-3 text-xs text-muted">
                    Sample only — not scannable and not linked to a payment account.
                  </p>
                </div>
              </div>
            )}

            {/* CARD */}
            {method === 'card' && (
              <div className="panel mt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2>Card Payment</h2>
                  <div className="flex gap-2 text-sm font-bold">
                    <span>VISA</span>
                    <span>Mastercard</span>
                    <span>RuPay</span>
                  </div>
                </div>

                <label className="mt-4 block font-semibold">
                  Card Category
                </label>
                <select
                  value={cardCategory}
                  onChange={(e) => setCardCategory(e.target.value)}
                  className={inputClass}
                >
                  <option>Debit Card</option>
                  <option>Credit Card</option>
                </select>

                <label className="mt-4 block font-semibold">
                  Cardholder Name
                </label>
                <input
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="Sample cardholder name"
                  className={inputClass}
                />

                <label className="mt-4 block font-semibold">
                  Card Number
                </label>
                <input
                  value="•••• •••• •••• 4242"
                  readOnly
                  className={`${inputClass} bg-gray-100`}
                />

                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold">
                      Expiry Date
                    </label>
                    <input
                      value="MM / YY"
                      readOnly
                      className={`${inputClass} bg-gray-100`}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold">CVV</label>
                    <input
                      value="•••"
                      readOnly
                      className={`${inputClass} bg-gray-100`}
                    />
                  </div>
                </div>

                <label className="mt-4 block font-semibold">
                  Card Network
                </label>
                <select
                  value={cardType}
                  onChange={(e) => setCardType(e.target.value)}
                  className={inputClass}
                >
                  <option>Visa</option>
                  <option>Mastercard</option>
                  <option>RuPay</option>
                </select>

                <label className="mt-4 block font-semibold">
                  Issuing Bank
                </label>
                <select
                  value={cardBank}
                  onChange={(e) => setCardBank(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select issuing bank</option>
                  <option>SBI</option>
                  <option>HDFC Bank</option>
                  <option>ICICI Bank</option>
                  <option>Axis Bank</option>
                  <option>Punjab National Bank</option>
                  <option>Kotak Mahindra Bank</option>
                </select>

                <p className="mt-3 text-sm text-muted">
                  Card number, expiry and CVV are sample display fields only.
                  Never enter real card details here.
                </p>
              </div>
            )}

            {/* NET BANKING */}
            {method === 'netbanking' && (
              <div className="panel mt-5">
                <h2>Net Banking Details</h2>

                <label className="mt-4 block font-semibold">
                  Select Bank
                </label>
                <select
                  value={bank}
                  onChange={(e) => setBank(e.target.value)}
                  className={inputClass}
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

            <div className="panel mt-5">
              <p className="text-sm text-muted">
                This is a simulated checkout. No actual payment is processed
                and no money is collected.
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
