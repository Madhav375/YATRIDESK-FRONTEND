
function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function Payment({ booking, onDone }) {
  const { busy, run } = useAction();

  const pay = async () => {
    const result = await run(async () => {
      const loaded = await loadRazorpayScript();
      if (!loaded) throw new Error('Could not load Razorpay Checkout. Try again.');

      // Create an order securely on the backend.
      const { order, keyId } = await api.post(
        `/bookings/${booking._id}/pay/order`,
        {}
      );

      return new Promise((resolve, reject) => {
        const options = {
          key: keyId,
          amount: order.amount,
          currency: order.currency,
          name: 'Yatra Desk',
          description: `Booking ${booking.bookingRef}`,
          order_id: order.id,

          handler: async (response) => {
            try {
              await api.post(
                `/bookings/${booking._id}/pay/verify`,
                response
              );
              resolve(true);
            } catch (error) {
              reject(error);
            }
          },

          modal: {
            ondismiss: () => reject(
              new Error('Payment was not completed. You can try again.')
            ),
          },

          theme: {
            color: '#2563eb',
          },
        };

        const checkout = new window.Razorpay(options);

        checkout.on('payment.failed', () => {
          reject(new Error('Payment failed. Please try again.'));
        });

        checkout.open();
      });
    }, 'Payment verified successfully');

    if (result) onDone();
  };

  return (
    <div className="panel mt-6 border-marigold">
      <h2>Complete your payment</h2>
      <p className="mt-1 text-muted">
        Pay securely through Razorpay.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="btn"
          disabled={busy}
          onClick={pay}
        >
          {busy ? 'Processing...' : `Pay ${money(booking.total)} with Razorpay`}
        </button>
      </div>
    </div>
  );
}
