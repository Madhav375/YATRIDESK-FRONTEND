import BookingTable from '../../components/BookingTable.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import { Empty, Loader } from '../../components/Status.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import { capitalise, money } from '../../utils/format.js';

const HEADINGS = {
  traveller: ['Your travel overview', 'Upcoming bookings', '/dashboard/trips/new', 'Plan a trip'],
  provider: [
    'Partner overview',
    'Latest booking requests',
    '/dashboard/packages/new',
    'Add package',
  ],
  admin: ['Platform reports', 'Latest bookings', null, null],
};

function Breakdown({ title, entries }) {
  const highest = Math.max(...entries.map(([, count]) => count), 1);
  return (
    <div className="panel">
      <h2 className="mb-3 text-lg">{title}</h2>
      {entries.length === 0 && <p className="text-muted">No data yet.</p>}
      {entries.map(([label, count]) => (
        <div key={label} className="mb-2">
          <div className="flex justify-between gap-3">
            <span>{capitalise(label)}</span>
            <span className="font-semibold">{count}</span>
          </div>
          <div className="h-2 rounded bg-mist">
            <div className="h-2 rounded bg-pine" style={{ width: `${(count / highest) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const request = useFetch('/dashboard');
  const [title, listTitle, to, action] = HEADINGS[user.role];

  return (
    <>
      <PageHeader title={title} to={to} action={action} />
      <Loader request={request}>
        {(data) => {
          const bookings = data.upcoming || data.recent;
          return (
            <>
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-4">
                {Object.entries(data.cards).map(([label, value]) => (
                  <div key={label} className="bg-white p-4">
                    <dt className="text-muted">{label}</dt>
                    <dd className="font-display text-2xl font-bold">
                      {label.includes('revenue') ? money(value) : value}
                    </dd>
                  </div>
                ))}
              </dl>

              {data.byStatus && (
                <div className="mt-6 grid gap-4 lg:grid-cols-2">
                  <Breakdown title="Bookings by status" entries={Object.entries(data.byStatus)} />
                  {data.byRole && (
                    <Breakdown title="Users by role" entries={Object.entries(data.byRole)} />
                  )}
                  {data.topPackages && (
                    <Breakdown
                      title="Most booked packages"
                      entries={data.topPackages.map((item) => [item.title, item.count])}
                    />
                  )}
                </div>
              )}

              <h2 className="mt-8 mb-3">{listTitle}</h2>
              {bookings.length ? (
                <BookingTable bookings={bookings} />
              ) : (
                <Empty message="Nothing here yet." />
              )}
            </>
          );
        }}
      </Loader>
    </>
  );
}
