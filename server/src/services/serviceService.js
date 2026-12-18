import {
  getAllServices,
  getServiceById,
  getWorkerServices,
  getWorkerServiceById,
  getWorkerServiceByWorkerAndService,
  createWorkerService,
  updateWorkerService,
  deleteWorkerService,
} from '../repositories/serviceRepository.js';
import { NotFoundError, ConflictError, ForbiddenError } from '../utils/errors.js';

export async function listServices(categoryId) {
  return getAllServices(categoryId);
}

export async function getService(id) {
  const service = await getServiceById(id);
  if (!service) {
    throw new NotFoundError('Service not found');
  }
  return service;
}

export async function listWorkerServices(workerProfileId) {
  return getWorkerServices(workerProfileId);
}

export async function addWorkerService(workerProfileId, serviceId, price, durationMinutes) {
  const existing = await getWorkerServiceByWorkerAndService(workerProfileId, serviceId);
  if (existing) {
    throw new ConflictError('Service already added for this worker');
  }
  return createWorkerService(workerProfileId, serviceId, price, durationMinutes);
}

async function assertWorkerOwnsService(workerProfileId, id) {
  const service = await getWorkerServiceById(id);
  if (!service) {
    throw new NotFoundError('Worker service not found');
  }
  if (service.worker_profile_id !== workerProfileId) {
    throw new ForbiddenError('Cannot modify another worker service');
  }
  return service;
}

export async function editWorkerService(workerProfileId, id, updates) {
  const service = await assertWorkerOwnsService(workerProfileId, id);

  const payload = {};
  if (updates.serviceId != null && updates.serviceId !== service.service_id) {
    throw new ConflictError('Changing the catalog service is not supported; remove and re-add it instead');
  }
  if (updates.price != null) payload.price = updates.price;
  if (updates.durationMinutes != null) payload.durationMinutes = updates.durationMinutes;
  if (updates.isActive != null) payload.isActive = updates.isActive;

  return updateWorkerService(id, payload);
}

export async function removeWorkerService(workerProfileId, id) {
  await assertWorkerOwnsService(workerProfileId, id);
  await deleteWorkerService(id);
}
