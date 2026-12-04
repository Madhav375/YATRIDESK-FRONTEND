import { Link } from 'react-router-dom';
import { date, money } from '../utils/format.js';
import { Badge } from './Status.jsx';

export default function BookingTable({ bookings, showTraveller }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Reference</th>
            <th>Package</th>
            <th>Travel date</th>
            <th>Total</th>
            <th>Status</th>
            <th>Payment</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking._id}>
              <td>
                <Link className="link whitespace-nowrap" to={`/dashboard/bookings/${booking._id}`}>
                  {booking.bookingRef}
                </Link>
              </td>
              <td>
                {booking.packageTitle}
                {showTraveller && booking.userId?.name && (
                  <span className="block text-sm text-muted">{booking.userId.name}</span>
                )}
              </td>
              <td>{date(booking.startDate)}</td>
              <td>{money(booking.total)}</td>
              <td>
                <Badge value={booking.status} />
              </td>
              <td>
                <Badge value={booking.paymentStatus} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
