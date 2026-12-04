import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { capitalise } from '../utils/format.js';

const LINKS = {
  traveller: [
    ['/dashboard', 'Overview'],
    ['/dashboard/trips', 'My trips'],
    ['/dashboard/bookings', 'My bookings'],
    ['/dashboard/saved', 'Saved destinations'],
    ['/dashboard/reviews', 'My reviews'],
    ['/dashboard/profile', 'Profile and settings'],
  ],
  provider: [
    ['/dashboard', 'Overview'],
    ['/dashboard/packages', 'My packages'],
    ['/dashboard/destinations', 'Destinations'],
    ['/dashboard/bookings', 'Booking requests'],
    ['/dashboard/profile', 'Profile and settings'],
  ],
  admin: [
    ['/dashboard', 'Reports'],
    ['/dashboard/users', 'Users'],
    ['/dashboard/destinations', 'Destinations'],
    ['/dashboard/packages', 'Packages'],
    ['/dashboard/bookings', 'Bookings'],
    ['/dashboard/reviews', 'Reviews'],
    ['/dashboard/profile', 'Profile and settings'],
  ],
};

export default function DashboardLayout() {
  const { user } = useAuth();

  return (
    <div className="container-page grid gap-8 py-8 md:grid-cols-[220px_1fr]">
      <aside className="min-w-0">
        <p className="font-display text-lg font-bold">{user.name}</p>
        <p className="text-muted">{capitalise(user.role)} account</p>
        <nav className="mt-4 flex gap-1 overflow-x-auto md:flex-col">
          {LINKS[user.role].map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard'}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 font-semibold whitespace-nowrap ${
                  isActive ? 'bg-pine text-white' : 'hover:bg-white'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <section className="min-w-0">
        <Outlet />
      </section>
    </div>
  );
}
