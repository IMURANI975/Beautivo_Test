import {
  getCustomerBookingSummary,
  getUpcomingBookingsForCustomer,
  getRecentBookingsByCustomer,
  getWorkerBookingSummary,
  getPendingBookingRequestsForWorker,
  getUpcomingBookingsForWorker,
  getRecentBookingsByWorker,
  getAdminOverview,
} from '../repositories/bookingRepository.js';
import { getWorkerReviewSummary } from '../repositories/reviewRepository.js';

export async function getCustomerDashboard(customerId) {
  const summary = await getCustomerBookingSummary(customerId);
  const today = new Date();
  const endDate = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  const formattedToday = today.toISOString().slice(0, 10);
  const formattedEndDate = endDate.toISOString().slice(0, 10);

  const upcomingBookings = await getUpcomingBookingsForCustomer(customerId, formattedToday, formattedEndDate, 5);
  const recentBookings = await getRecentBookingsByCustomer(customerId, 5);

  return {
    summary,
    upcomingBookings,
    recentBookings,
  };
}

export async function getWorkerDashboard(workerProfileId) {
  const summary = await getWorkerBookingSummary(workerProfileId);
  const reviewSummary = await getWorkerReviewSummary(workerProfileId);
  const today = new Date();
  const endDate = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  const formattedToday = today.toISOString().slice(0, 10);
  const formattedEndDate = endDate.toISOString().slice(0, 10);

  const pendingRequests = await getPendingBookingRequestsForWorker(workerProfileId, 5);
  const upcomingBookings = await getUpcomingBookingsForWorker(workerProfileId, formattedToday, formattedEndDate, 5);
  const recentBookings = await getRecentBookingsByWorker(workerProfileId, 5);

  return {
    summary,
    reviewSummary,
    pendingRequests,
    upcomingBookings,
    recentBookings,
  };
}

export async function getAdminDashboard() {
  const overview = await getAdminOverview();
  return { overview };
}
