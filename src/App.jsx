
import { Route, Routes } from 'react-router-dom';

import Layout from './components/Layout.jsx';
import DashboardLayout from './components/DashboardLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Home from './pages/public/Home.jsx';
import Destinations from './pages/public/Destinations.jsx';
import DestinationDetail from './pages/public/DestinationDetail.jsx';
import Packages from './pages/public/Packages.jsx';
import PackageDetail from './pages/public/PackageDetail.jsx';
import NotFound from './pages/public/NotFound.jsx';

import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
import ForgotPassword from './pages/auth/ForgotPassword.jsx';
import ResetPassword from './pages/auth/ResetPassword.jsx';

import Dashboard from './pages/shared/Dashboard.jsx';
import Bookings from './pages/shared/Bookings.jsx';
import BookingDetail from './pages/shared/BookingDetail.jsx';
import PaymentPage from './pages/shared/PaymentPage.jsx';
import Profile from './pages/shared/Profile.jsx';
import Reviews from './pages/shared/Reviews.jsx';

import Trips from './pages/traveller/Trips.jsx';
import TripForm from './pages/traveller/TripForm.jsx';
import TripDetail from './pages/traveller/TripDetail.jsx';
import Saved from './pages/traveller/Saved.jsx';
import Checkout from './pages/traveller/Checkout.jsx';

import ManageDestinations from './pages/provider/ManageDestinations.jsx';
import DestinationForm from './pages/provider/DestinationForm.jsx';
import ManagePackages from './pages/provider/ManagePackages.jsx';
import PackageForm from './pages/provider/PackageForm.jsx';

import Users from './pages/admin/Users.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="destinations" element={<Destinations />} />
        <Route path="destinations/:id" element={<DestinationDetail />} />
        <Route path="packages" element={<Packages />} />
        <Route path="packages/:id" element={<PackageDetail />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password/:token" element={<ResetPassword />} />

        <Route element={<ProtectedRoute roles={['traveller']} />}>
          <Route path="book/:packageId" element={<Checkout />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="bookings/:id" element={<BookingDetail />} />
            <Route element={<ProtectedRoute roles={['traveller']} />}>
              <Route path="bookings/:id/payment" element={<PaymentPage />} />
              <Route path="trips" element={<Trips />} />
              <Route path="trips/new" element={<TripForm />} />
              <Route path="trips/:id" element={<TripDetail />} />
              <Route path="trips/:id/edit" element={<TripForm />} />
              <Route path="saved" element={<Saved />} />
            </Route>

            <Route element={<ProtectedRoute roles={['traveller', 'admin']} />}>
              <Route path="reviews" element={<Reviews />} />
            </Route>

            <Route element={<ProtectedRoute roles={['provider', 'admin']} />}>
              <Route path="destinations" element={<ManageDestinations />} />
              <Route path="destinations/new" element={<DestinationForm />} />
              <Route path="destinations/:id/edit" element={<DestinationForm />} />
              <Route path="packages" element={<ManagePackages />} />
              <Route path="packages/new" element={<PackageForm />} />
              <Route path="packages/:id/edit" element={<PackageForm />} />
            </Route>

            <Route element={<ProtectedRoute roles={['admin']} />}>
              <Route path="users" element={<Users />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
