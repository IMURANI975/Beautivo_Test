import { ValidationError } from '../utils/errors.js';

const LOCATION_TYPES = new Set(['salon', 'home_service', 'mobile_service']);

function cleanText(value) {
  const cleaned = Array.from(value, (character) => {
    const code = character.charCodeAt(0);
    return code < 32 || code === 127 ? ' ' : character;
  }).join('');
  return cleaned.trim().replace(/\s+/g, ' ');
}

function textField(value, field, errors, { required = false, maxLength = 255 } = {}) {
  if (value == null || value === '') {
    if (required) errors.push({ field, message: `${field} is required` });
    return null;
  }

  if (typeof value !== 'string') {
    errors.push({ field, message: `${field} must be text` });
    return null;
  }

  const cleaned = cleanText(value);
  if (!cleaned) {
    if (required) errors.push({ field, message: `${field} is required` });
    return null;
  }
  if (cleaned.length > maxLength) {
    errors.push({ field, message: `${field} must be at most ${maxLength} characters` });
    return null;
  }
  return cleaned;
}

export function validateWorkerLocationPayload(payload) {
  const errors = [];
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ValidationError('Invalid worker location data', [
      { field: 'body', message: 'A location object is required' },
    ]);
  }

  const locationType = payload.locationType;
  if (!LOCATION_TYPES.has(locationType)) {
    errors.push({ field: 'locationType', message: 'Choose a valid location type' });
  }

  if (typeof payload.isPublic !== 'boolean') {
    errors.push({ field: 'isPublic', message: 'isPublic must be a boolean' });
  }

  const homeService = locationType === 'home_service';
  const address = textField(payload.address, 'address', errors, { required: !homeService });
  const serviceArea = textField(payload.serviceArea, 'serviceArea', errors, { required: homeService });
  const googlePlaceId = textField(payload.googlePlaceId, 'googlePlaceId', errors);

  let latitude = null;
  let longitude = null;
  if (homeService) {
    if (
      payload.latitude != null || payload.longitude != null ||
      address != null || googlePlaceId != null
    ) {
      errors.push({
        field: 'location',
        message: 'Home-service locations must use a service area and cannot include a street address or coordinates',
      });
    }
  } else {
    latitude = payload.latitude;
    longitude = payload.longitude;

    if (typeof latitude !== 'number' || !Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      errors.push({ field: 'latitude', message: 'Latitude must be between -90 and 90' });
    }
    if (typeof longitude !== 'number' || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      errors.push({ field: 'longitude', message: 'Longitude must be between -180 and 180' });
    }
    if (serviceArea != null) {
      errors.push({ field: 'serviceArea', message: 'Service area is only used for home-service locations' });
    }
  }

  if (errors.length) {
    throw new ValidationError('Invalid worker location data', errors);
  }

  return {
    locationType,
    address: homeService ? null : address,
    serviceArea: homeService ? serviceArea : null,
    latitude,
    longitude,
    googlePlaceId: homeService ? null : googlePlaceId,
    isPublic: payload.isPublic,
  };
}

export function validateWorkerLocation(req, _res, next) {
  try {
    req.validatedLocation = validateWorkerLocationPayload(req.body);
    next();
  } catch (error) {
    next(error);
  }
}
