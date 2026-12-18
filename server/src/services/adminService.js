import { ForbiddenError, NotFoundError, ValidationError } from '../utils/errors.js';
import { getAdminBookingHistory } from '../repositories/bookingRepository.js';
import { listAdminUsers, updateManagedUserStatus, listWorkerApprovals, setWorkerApproval } from '../repositories/adminRepository.js';
import { getUserById } from '../repositories/userRepository.js';

const roles = new Set(['customer', 'worker', 'admin']);
const statuses = new Set(['active', 'pending', 'suspended']);
const bookingStatuses = new Set(['pending', 'confirmed', 'completed', 'rejected', 'cancelled']);

function parsePagination(page, limit) {
  const parsedPage = Number(page);
  const parsedLimit = Number(limit);
  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    throw new ValidationError('Page must be a positive integer');
  }
  if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
    throw new ValidationError('Limit must be an integer between 1 and 100');
  }
  return { page: parsedPage, limit: parsedLimit, offset: (parsedPage - 1) * parsedLimit };
}

export async function getManagedUsers(filters = {}) {
  const { query = '', role = '', status = '', page = '1', limit = '50' } = filters;
  const pagination = parsePagination(page, limit);
  if (role && !roles.has(role)) {
    throw new ValidationError('Role filter is invalid');
  }
  if (status && !statuses.has(status)) {
    throw new ValidationError('Status filter is invalid');
  }
  if (typeof query !== 'string' || query.length > 100) {
    throw new ValidationError('Search query must be 100 characters or fewer');
  }

  const result = await listAdminUsers({
    query: query.trim(),
    role,
    status,
    limit: pagination.limit,
    offset: pagination.offset,
  });

  return { ...result, page: pagination.page, limit: pagination.limit };
}

export async function getAdminBookings(filters = {}) {
  const { query = '', status = '', page = '1', limit = '25' } = filters;
  const pagination = parsePagination(page, limit);
  if (status && !bookingStatuses.has(status)) {
    throw new ValidationError('Booking status filter is invalid');
  }
  if (typeof query !== 'string' || query.length > 100) {
    throw new ValidationError('Search query must be 100 characters or fewer');
  }
  const result = await getAdminBookingHistory({
    query: query.trim(),
    status,
    limit: pagination.limit,
    offset: pagination.offset,
  });
  return { ...result, page: pagination.page, limit: pagination.limit };
}

export async function setManagedUserStatus({ userId, status, adminId }) {
  const id = Number(userId);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new ValidationError('User ID must be a positive integer');
  }
  if (!statuses.has(status)) {
    throw new ValidationError('Status must be active, pending, or suspended');
  }
  if (id === Number(adminId)) {
    throw new ForbiddenError('You cannot change your own account status');
  }

  const user = await getUserById(id);
  if (!user) throw new NotFoundError('User not found');
  if (user.role === 'admin') {
    throw new ForbiddenError('Admin accounts cannot be changed here');
  }

  const updated = await updateManagedUserStatus(id, status);
  if (!updated) throw new NotFoundError('User not found');
  return updated;
}

export async function getWorkerApprovals(filters = {}) {
  const status = filters.status || '';
  if (status && !['PENDING','APPROVED','REJECTED'].includes(status)) {
    throw new ValidationError('Worker approval status is invalid');
  }
  const pagination = parsePagination(filters.page || '1', filters.limit || '25');
  const result = await listWorkerApprovals({
    status,
    limit: pagination.limit,
    offset: pagination.offset,
  });
  return { ...result, page: pagination.page, limit: pagination.limit };
}

export async function setWorkerApprovalStatus({ workerProfileId, status, adminId }) {
  const id = Number(workerProfileId);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new ValidationError('Worker profile ID must be a positive integer');
  }
  if (!['PENDING','APPROVED','REJECTED'].includes(status)) {
    throw new ValidationError('Worker approval status is invalid');
  }
  const updated = await setWorkerApproval(id, status, adminId);
  if (!updated) throw new NotFoundError('Worker profile not found');
  return updated;
}
