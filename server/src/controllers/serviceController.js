import {
  listServices,
  getService,
  listWorkerServices,
  addWorkerService,
  editWorkerService,
  removeWorkerService,
} from '../services/serviceService.js';

export async function getServices(req, res) {
  const categoryId = req.query.categoryId;
  const services = await listServices(categoryId);
  res.json({ success: true, data: services });
}

export async function getServiceById(req, res) {
  const service = await getService(req.params.id);
  res.json({ success: true, data: service });
}

export async function getWorkerServices(req, res) {
  const services = await listWorkerServices(req.user.workerProfileId);
  res.json({ success: true, data: services });
}

export async function getWorkerServicesByProfile(req, res) {
  const services = await listWorkerServices(Number(req.params.workerProfileId));
  res.json({ success: true, data: services });
}

export async function addServiceToWorker(req, res) {
  const { serviceId, price, durationMinutes } = req.body;
  const workerService = await addWorkerService(req.user.workerProfileId, serviceId, price, durationMinutes);
  res.status(201).json({ success: true, data: workerService });
}

export async function updateWorkerService(req, res) {
  const service = await editWorkerService(req.user.workerProfileId, req.params.id, req.body);
  res.json({ success: true, data: service });
}

export async function deleteWorkerService(req, res) {
  await removeWorkerService(req.user.workerProfileId, req.params.id);
  res.json({ success: true, data: { message: 'Worker service removed' } });
}
