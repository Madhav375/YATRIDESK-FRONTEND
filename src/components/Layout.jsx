import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="mt-16 border-t border-line bg-white py-6">
        <p className="container-page text-muted">
          Yatra Desk is a student capstone project. Payments are simulated.
        </p>
      </footer>
    </div>
  );
}
