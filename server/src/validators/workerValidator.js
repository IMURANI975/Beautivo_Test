import { ValidationError } from '../utils/errors.js';

function isString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isBoolean(value) {
  return typeof value === 'boolean';
}

function isDecimal(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

export function validateWorkerProfile(req, _res, next) {
  const {
    bio,
    salonName,
    locationAddress,
    locationCity,
    locationState,
    locationCountry,
    latitude,
    longitude,
    allowsHomeService,
    homeServiceFee,
  } = req.body;

  const errors = [];

  if (bio != null && !isString(bio)) {
    errors.push({ field: 'bio', message: 'Bio must be text' });
  }
  if (salonName != null && !isString(salonName)) {
    errors.push({ field: 'salonName', message: 'Salon name must be text' });
  }
  if (locationAddress != null && !isString(locationAddress)) {
    errors.push({ field: 'locationAddress', message: 'Valid address is required' });
  }
  if (locationCity != null && !isString(locationCity)) {
    errors.push({ field: 'locationCity', message: 'Valid city is required' });
  }
  if (locationState != null && !isString(locationState)) {
    errors.push({ field: 'locationState', message: 'Valid state is required' });
  }
  if (locationCountry != null && !isString(locationCountry)) {
    errors.push({ field: 'locationCountry', message: 'Valid country is required' });
  }
  if (latitude != null && !isDecimal(latitude)) {
    errors.push({ field: 'latitude', message: 'Latitude must be a number' });
  }
  if (longitude != null && !isDecimal(longitude)) {
    errors.push({ field: 'longitude', message: 'Longitude must be a number' });
  }
  if (allowsHomeService != null && !isBoolean(allowsHomeService)) {
    errors.push({ field: 'allowsHomeService', message: 'Allows home service must be boolean' });
  }
  if (homeServiceFee != null && !isDecimal(homeServiceFee)) {
    errors.push({ field: 'homeServiceFee', message: 'Home service fee must be a number' });
  }

  if (errors.length > 0) {
    throw new ValidationError('Invalid worker profile data', errors);
  }

  next();
}
