import { createWorkerProfile, getWorkerProfileByUserId, updateWorkerProfile, searchWorkerProfiles, getPublicWorkerProfileById, getWorkingHoursByWorkerProfileId } from '../repositories/workerRepository.js';
import { getWorkerServices } from '../repositories/serviceRepository.js';
import { BadRequestError, ConflictError, NotFoundError } from '../utils/errors.js';

export async function createProfile(userId, payload) {
  const existingProfile = await getWorkerProfileByUserId(userId);
  if (existingProfile) {
    throw new ConflictError('Worker profile already exists');
  }

  if (!payload.salonName && !payload.bio) {
    throw new BadRequestError('Profile must include a bio or salon name');
  }

  return createWorkerProfile({
    userId,
    bio: payload.bio,
    salonName: payload.salonName,
    locationAddress: payload.locationAddress,
    locationCity: payload.locationCity,
    locationState: payload.locationState,
    locationCountry: payload.locationCountry,
    latitude: payload.latitude,
    longitude: payload.longitude,
    allowsHomeService: payload.allowsHomeService,
    homeServiceFee: payload.homeServiceFee,
  });
}

export async function getProfile(userId) {
  return getWorkerProfileByUserId(userId);
}

export async function getProfileDetails(userId) {
  const profile = await getWorkerProfileByUserId(userId);
  if (!profile) {
    return null;
  }

  const [services, workingHours] = await Promise.all([
    getWorkerServices(profile.id),
    getWorkingHoursByWorkerProfileId(profile.id),
  ]);

  return { ...profile, services, workingHours };
}

export async function editProfile(userId, payload) {
  return updateWorkerProfile(userId, payload);
}

export async function searchWorkers(filters) {
  return searchWorkerProfiles(filters);
}

export async function getWorkerById(id) {
  const profile = await getPublicWorkerProfileById(id);
  if (!profile) {
    throw new NotFoundError('Worker not found');
  }

  const [services, workingHours] = await Promise.all([
    getWorkerServices(profile.id),
    getWorkingHoursByWorkerProfileId(profile.id),
  ]);

  return {
    ...profile,
    services: services.filter((service) => service.is_active),
    workingHours,
  };
}
