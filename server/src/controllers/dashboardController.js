import {
  getCustomerDashboard as fetchCustomerDashboard,
  getWorkerDashboard as fetchWorkerDashboard,
  getAdminDashboard as fetchAdminDashboard,
} from '../services/dashboardService.js';

function sanitizePublicData(value) {
  if (Array.isArray(value)) return value.map(sanitizePublicData);
  if (!value || typeof value !== 'object') return value;
  const safe = { ...value };
  delete safe.id;
  delete safe.customer_id;
  delete safe.worker_profile_id;
  delete safe.address_id;
  for (const [key, nested] of Object.entries(safe)) {
    if (nested && typeof nested === 'object') safe[key] = sanitizePublicData(nested);
  }
  return safe;
}

export async function getCustomerDashboard(req, res) {
  const data = await fetchCustomerDashboard(req.user.userId);
  res.json({ success: true, data: sanitizePublicData(data) });
}

export async function getWorkerDashboard(req, res) {
  const data = await fetchWorkerDashboard(req.user.workerProfileId);
  res.json({ success: true, data: sanitizePublicData(data) });
}

export async function getAdminDashboard(req, res) {
  const data = await fetchAdminDashboard();
  res.json({ success: true, data: sanitizePublicData(data) });
}
