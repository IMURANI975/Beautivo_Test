import {
  getAdminBookings,
  getManagedUsers,
  setManagedUserStatus,
  getWorkerApprovals,
  setWorkerApprovalStatus,
} from '../services/adminService.js';

function publicBooking(value) {
  if (Array.isArray(value)) return value.map(publicBooking);
  if (!value || typeof value !== 'object') return value;
  const safe = { ...value };
  delete safe.id;
  delete safe.customer_id;
  delete safe.worker_profile_id;
  delete safe.address_id;
  if (safe.bookings) safe.bookings = publicBooking(safe.bookings);
  return safe;
}

export async function listUsers(req, res) {
  const data = await getManagedUsers(req.query);
  res.json({ success: true, data });
}

export async function updateUserStatus(req, res) {
  const data = await setManagedUserStatus({
    userId: req.params.id,
    status: req.body.status,
    adminId: req.user.userId,
  });
  res.json({ success: true, data });
}

export async function listBookings(req, res) {
  const data = await getAdminBookings(req.query);
  res.json({ success: true, data: publicBooking(data) });
}

export async function listWorkerApprovals(req, res) {
  const data = await getWorkerApprovals(req.query);
  res.json({ success: true, data });
}

export async function updateWorkerApproval(req, res) {
  const data = await setWorkerApprovalStatus({
    workerProfileId: req.params.id,
    status: req.body.status,
    adminId: req.user.userId,
  });
  res.json({ success: true, data });
}
