import { ValidationError } from '../utils/errors.js';

function isValidDate(value) {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

function isValidTime(value) {
  return typeof value === 'string' && /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(value);
}

export function validateBooking(req, _res, next) {
  const { workerProfileId, workerServiceId, serviceType, scheduledDate, startTime, addressId, durationMinutes } = req.body;
  const errors = [];

  if (!Number.isInteger(workerProfileId) || workerProfileId <= 0) {
    errors.push({ field: 'workerProfileId', message: 'Worker profile ID is required' });
  }
  if (!Number.isInteger(workerServiceId) || workerServiceId <= 0) {
    errors.push({ field: 'workerServiceId', message: 'Worker service ID is required' });
  }
  if (!['salon', 'home'].includes(serviceType)) {
    errors.push({ field: 'serviceType', message: 'Service type must be salon or home' });
  }
  if (!isValidDate(scheduledDate)) {
    errors.push({ field: 'scheduledDate', message: 'Valid scheduled date is required' });
  }
  if (!isValidTime(startTime)) {
    errors.push({ field: 'startTime', message: 'Valid start time is required' });
  }
  if (serviceType === 'home' && (!Number.isInteger(addressId) || addressId <= 0)) {
    errors.push({ field: 'addressId', message: 'Home booking requires a valid address' });
  }
  if (durationMinutes != null && (!Number.isInteger(durationMinutes) || durationMinutes <= 0)) {
    errors.push({ field: 'durationMinutes', message: 'Duration must be a positive integer' });
  }

  if (errors.length > 0) {
    throw new ValidationError('Invalid booking data', errors);
  }

  next();
}
