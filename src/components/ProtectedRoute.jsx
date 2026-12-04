import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ErrorBox, Loading } from './Status.jsx';

// The backend enforces the same rules; this only keeps the screens consistent.
export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="container-page py-8">
        <ErrorBox message="Your account does not have access to this page." />
      </div>
    );
  }
  return <Outlet />;
}
