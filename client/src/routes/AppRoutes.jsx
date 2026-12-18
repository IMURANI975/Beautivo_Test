import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import MainLayout from '../layouts/MainLayout';
import HomePage from '../pages/HomePage';
import WorkerSearchPage from '../pages/WorkerSearchPage';
import ProfessionalDetailPage from '../pages/ProfessionalDetailPage';
import DashboardPage from '../pages/DashboardPage';
import CustomerBookingHistoryPage from '../pages/CustomerBookingHistoryPage';
import WorkerBookingHistoryPage from '../pages/WorkerBookingHistoryPage';
import WorkerSetupPage from '../pages/WorkerSetupPage';
import WorkerProfilePage from '../pages/WorkerProfilePage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import VerifyEmailPage from '../pages/VerifyEmailPage';
import AboutPage from '../pages/AboutPage';
import HelpPage from '../pages/HelpPage';
import PrivacyPage from '../pages/PrivacyPage';
import TermsPage from '../pages/TermsPage';
import NotFoundPage from '../pages/NotFoundPage';
import AdminPage from '../pages/AdminPage';
import NotificationsPage from '../pages/NotificationsPage';
import FavoriteBarbersPage from '../pages/FavoriteBarbersPage';
import AdminBookingsPage from '../pages/AdminBookingsPage';
import ProtectedRoute from './ProtectedRoute';

function ScrollRestoration() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const element = document.querySelector(location.hash);
      if (element) {
        element.scrollIntoView({ block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.pathname, location.search, location.hash]);

  return null;
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <ScrollRestoration />
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/discover" element={<WorkerSearchPage />} />
          <Route path="/professionals/:id" element={<ProfessionalDetailPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute roles={['customer']}>
                <CustomerBookingHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/favorites"
            element={
              <ProtectedRoute roles={['customer']}>
                <FavoriteBarbersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/worker/setup"
            element={
              <ProtectedRoute roles={['worker']}>
                <WorkerSetupPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/worker/profile"
            element={
              <ProtectedRoute roles={['worker']}>
                <WorkerProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/worker/bookings"
            element={
              <ProtectedRoute roles={['worker']}>
                <WorkerBookingHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
