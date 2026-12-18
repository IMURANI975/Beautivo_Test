import { createProfile, getProfileDetails, editProfile, searchWorkers, getWorkerById } from '../services/workerService.js';
import { NotFoundError } from '../utils/errors.js';

export async function searchWorkerProfiles(req, res) {
  const filters = {
    categoryId: req.query.categoryId ? Number(req.query.categoryId) : undefined,
    serviceId: req.query.serviceId ? Number(req.query.serviceId) : undefined,
    city: req.query.city,
    state: req.query.state,
    allowsHomeService: req.query.allowsHomeService != null ? req.query.allowsHomeService === 'true' : undefined,
    queryText: req.query.query,
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
  };
  const profiles = await searchWorkers(filters);
  res.json({ success: true, data: profiles });
}

export async function getPublicWorkerProfile(req, res) {
  const profile = await getWorkerById(req.params.id);
  res.json({ success: true, data: profile });
}

export async function registerProfile(req, res) {
  const profile = await createProfile(req.user.userId, req.body);
  res.status(201).json({ success: true, data: profile });
}

export async function getOwnProfile(req, res) {
  const profile = await getProfileDetails(req.user.userId);
  if (!profile) {
    throw new NotFoundError('Worker profile not found');
  }
  res.json({ success: true, data: profile });
}

export async function updateProfile(req, res) {
  const profile = await editProfile(req.user.userId, req.body);
  if (!profile) {
    throw new NotFoundError('Worker profile not found');
  }
  res.json({ success: true, data: profile });
}
