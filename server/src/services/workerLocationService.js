import {
  createWorkerLocation,
  deleteWorkerLocation,
  getPublicWorkerLocation,
  getWorkerLocation,
  updateWorkerLocation,
} from '../repositories/workerLocationRepository.js';
import { ConflictError, NotFoundError } from '../utils/errors.js';

function requireWorkerProfile(workerProfileId) {
  if (!workerProfileId) {
    throw new NotFoundError('Worker profile not found');
  }
}

export function serializeLocation(location) {
  if (!location) return null;

  const homeService = location.location_type === 'home_service';
  return {
    locationType: location.location_type,
    address: homeService ? null : location.address,
    serviceArea: homeService ? location.service_area : null,
    latitude: homeService || location.latitude == null ? null : Number(location.latitude),
    longitude: homeService || location.longitude == null ? null : Number(location.longitude),
    googlePlaceId: homeService ? null : location.google_place_id,
    ...(Object.hasOwn(location, 'is_public') ? { isPublic: Boolean(location.is_public) } : {}),
    createdAt: location.created_at,
    updatedAt: location.updated_at,
  };
}

export async function getMyWorkerLocation(workerProfileId) {
  requireWorkerProfile(workerProfileId);
  return serializeLocation(await getWorkerLocation(workerProfileId));
}

export async function addWorkerLocation(workerProfileId, location) {
  requireWorkerProfile(workerProfileId);

  try {
    await createWorkerLocation(workerProfileId, location);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw new ConflictError('A location already exists; update it instead');
    }
    throw error;
  }

  return getMyWorkerLocation(workerProfileId);
}

export async function editWorkerLocation(workerProfileId, location) {
  requireWorkerProfile(workerProfileId);
  if (!(await getWorkerLocation(workerProfileId))) {
    throw new NotFoundError('Worker location not found');
  }
  const updatedLocation = await updateWorkerLocation(workerProfileId, location);
  if (!updatedLocation) {
    throw new NotFoundError('Worker location not found');
  }
  return serializeLocation(updatedLocation);
}

export async function removeWorkerLocation(workerProfileId) {
  requireWorkerProfile(workerProfileId);
  if (!(await deleteWorkerLocation(workerProfileId))) {
    throw new NotFoundError('Worker location not found');
  }
  return { deleted: true };
}

export async function getPublicLocation(workerProfileId) {
  const id = Number(workerProfileId);
  if (!Number.isSafeInteger(id) || id < 1) return null;
  return serializeLocation(await getPublicWorkerLocation(id));
}
