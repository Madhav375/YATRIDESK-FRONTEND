import { useState } from 'react';
import BookingTable from '../../components/BookingTable.jsx';
import Field from '../../components/Field.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Pagination from '../../components/Pagination.jsx';
import { Empty, Loader } from '../../components/Status.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import { query } from '../../utils/format.js';

const TITLES = { traveller: 'My bookings', provider: 'Booking requests', admin: 'All bookings' };
const STATUSES = ['pending', 'confirmed', 'completed', 'rejected', 'cancelled'];

export default function Bookings() {
  const { user } = useAuth();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const request = useFetch(`/bookings?${query({ status, page })}`);

  return (
    <>
      <PageHeader title={TITLES[user.role]} />
      <Field
        label="Filter by status"
        as="select"
        className="mb-4 max-w-xs"
        options={[['', 'All'], ...STATUSES]}
        value={status}
        onChange={(event) => {
          setStatus(event.target.value);
          setPage(1);
        }}
      />
      <Loader request={request}>
        {(data) =>
          data.items.length ? (
            <>
              <BookingTable bookings={data.items} showTraveller={user.role !== 'traveller'} />
              <Pagination page={data.page} pages={data.pages} onChange={setPage} />
            </>
          ) : (
            <Empty
              message="No bookings found."
              to={user.role === 'traveller' ? '/packages' : null}
              action="Browse packages"
            />
          )
        }
      </Loader>
    </>
  );
}
