import api from './axios';

export async function fetchAdminUsers(filters = {}, options = {}) {
  const { data } = await api.get('/admin/users', { params: filters, ...options });
  return data.data;
}

export async function updateAdminUserStatus(id, status) {
  const { data } = await api.patch(`/admin/users/${id}/status`, { status });
  return data.data;
}

export async function fetchWorkerApprovals(filters = {}) {
  const { data } = await api.get('/admin/workers/approvals', { params: filters });
  return data.data;
}

export async function updateWorkerApproval(id, status) {
  const { data } = await api.patch(`/admin/workers/${id}/approval`, { status });
  return data.data;
}
