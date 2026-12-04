import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const linkClass = ({ isActive }) =>
  `py-1 font-semibold ${isActive ? 'text-marigold' : 'text-white hover:text-marigold'}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const signOut = () => {
    navigate('/');
    logout();
  };

  return (
    <header className="bg-pine-dark text-white">
      <div className="container-page flex flex-wrap items-center justify-between py-4">
        <Link to="/" className="font-display text-2xl font-bold">
          Yatra Desk
        </Link>
        <button
          type="button"
          className="rounded border border-white/40 px-3 py-1 md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          Menu
        </button>
        <nav
          className={`${open ? 'flex' : 'hidden'} w-full flex-col gap-3 pt-4 md:flex md:w-auto md:flex-row md:items-center md:gap-7 md:pt-0`}
          onClick={() => setOpen(false)}
        >
          <NavLink to="/destinations" className={linkClass}>
            Destinations
          </NavLink>
          <NavLink to="/packages" className={linkClass}>
            Packages
          </NavLink>
          {user ? (
            <>
              <NavLink to="/dashboard" className={linkClass}>
                Dashboard
              </NavLink>
              <button type="button" className="text-left font-semibold" onClick={signOut}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Log in
              </NavLink>
              <Link to="/register" className="btn-accent">
                Create account
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
