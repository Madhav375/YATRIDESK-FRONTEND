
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

  const [upiApp, setUpiApp] = useState('Google Pay');
  const [upiId, setUpiId] = useState('');
  const [upiName, setUpiName] = useState('');

  const [cardName, setCardName] = useState('');
  const [cardType, setCardType] = useState('Visa');
  const [cardCategory, setCardCategory] = useState('Debit Card');
  const [cardBank, setCardBank] = useState('');

  const [bank, setBank] = useState('');
  const [accountName, setAccountName] = useState('');
  const [accountType, setAccountType] = useState('Savings');

  const [billingName, setBillingName] = useState('');
  const [billingEmail, setBillingEmail] = useState('');
  const [billingAddress, setBillingAddress] = useState('');

  const [error, setError] = useState('');

  const methods = [
    { id: 'upi', title: 'UPI', description: 'Pay using UPI' },
    { id: 'card', title: 'Card', description: 'Credit or debit card' },
    {
      id: 'netbanking',
      title: 'Net Banking',
      description: 'Pay through your bank',
    },
  ];

  const completePayment = async (booking) => {
    setError('');

    if (!billingName.trim() || !billingEmail.trim() || !billingAddress.trim()) {
      setError('Please complete all billing details.');
      return;
    }

    if (method === 'upi' && (!upiId.trim() || !upiName.trim())) {
      setError('Please enter the sample UPI ID and payer name.');
      return;
    }

    if (method === 'card' && (!cardName.trim() || !cardBank)) {
      setError('Please enter the cardholder name and select a bank.');
      return;
    }

    if (method === 'netbanking' && (!bank || !accountName.trim())) {
      setError('Please select a bank and enter the account holder display name.');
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

  const inputClass =
    'mt-2 w-full rounded-lg border border-gray-300 p-3';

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

            {/* Payment Method */}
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
                <h2>UPI Payment Details</h2>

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
                  Payer Name
                </label>
                <input
                  value={upiName}
                  onChange={(e) => setUpiName(e.target.value)}
                  placeholder="Enter sample payer name"
                  className={inputClass}
                />

                <label className="mt-4 block font-semibold">
                  Sample UPI ID
                </label>
                <input
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="traveller@demo"
                  className={inputClass}
                />

                <p className="mt-2 text-sm text-muted">
                  Use fictional sample details only. No actual UPI transaction is made.
                </p>
              </div>
            )}

            {/* Card */}
            {method === 'card' && (
              <div className="panel mt-5">
                <h2>Card Payment Details</h2>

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
                  placeholder="Enter sample cardholder name"
                  className={inputClass}
                />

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

                <p className="mt-2 text-sm text-muted">
                  No card number, expiry date or CVV is collected.
                </p>
              </div>
            )}

            {/* Net Banking */}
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

                <label className="mt-4 block font-semibold">
                  Account Holder Name
                </label>
                <input
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="Enter sample account holder name"
                  className={inputClass}
                />

                <label className="mt-4 block font-semibold">
                  Account Type
                </label>
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                  className={inputClass}
                >
                  <option>Savings</option>
                  <option>Current</option>
                </select>

                <p className="mt-2 text-sm text-muted">
                  No account number, banking password or OTP is required.
                </p>
              </div>
            )}

            {/* Billing Details */}
            <div className="panel mt-5">
              <h2>Billing Information</h2>
              <p className="mt-1 text-muted">
                Enter sample details for the checkout summary.
              </p>

              <label className="mt-4 block font-semibold">
                Billing Name
              </label>
              <input
                value={billingName}
                onChange={(e) => setBillingName(e.target.value)}
                placeholder="Enter billing name"
                className={inputClass}
              />

              <label className="mt-4 block font-semibold">
                Email Address
              </label>
              <input
                type="email"
                value={billingEmail}
                onChange={(e) => setBillingEmail(e.target.value)}
                placeholder="traveller@example.com"
                className={inputClass}
              />

              <label className="mt-4 block font-semibold">
                Billing Address
              </label>
              <textarea
                value={billingAddress}
                onChange={(e) => setBillingAddress(e.target.value)}
                placeholder="Enter sample billing address"
                rows={3}
                className={inputClass}
              />
            </div>

            {/* Order Review */}
            <div className="panel mt-5">
              <h2>Order Review</h2>

              <div className="mt-4 space-y-3">
                <div className="flex justify-between gap-3">
                  <span className="text-muted">Package price per traveller</span>
                  <span>{money(unitPrice)}</span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-muted">Number of travellers</span>
                  <span>× {travellerCount}</span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-muted">Payment method</span>
                  <span className="font-semibold">
                    {method === 'upi'
                      ? `UPI - ${upiApp}`
                      : method === 'card'
                        ? `${cardCategory} - ${cardType}`
                        : 'Net Banking'}
                  </span>
                </div>

                <div className="flex justify-between gap-3 border-t pt-3">
                  <span className="font-semibold">Final Amount</span>
                  <span className="text-2xl font-bold">
                    {money(booking.total)}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Confirmation */}
            <div className="panel mt-5">
              <p className="text-sm text-muted">
                This checkout uses a simulated payment process. No real payment
                is processed and no money is collected.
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
