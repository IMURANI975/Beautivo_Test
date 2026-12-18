import { ValidationError } from '../utils/errors.js';

function isValidDayOfWeek(value) {
  return Number.isInteger(value) && value >= 0 && value <= 6;
}

function isValidTime(value) {
  return typeof value === 'string' && /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(value);
}

function isValidDate(value) {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

export function validateAvailabilityEntry(req, _res, next) {
  const { dayOfWeek, startTime, endTime, startDate, endDate } = req.body;
  const errors = [];

  if (dayOfWeek != null && !isValidDayOfWeek(dayOfWeek)) {
    errors.push({ field: 'dayOfWeek', message: 'Day of week must be between 0 and 6' });
  }
  if (startTime != null && !isValidTime(startTime)) {
    errors.push({ field: 'startTime', message: 'Start time must be HH:MM' });
  }
  if (endTime != null && !isValidTime(endTime)) {
    errors.push({ field: 'endTime', message: 'End time must be HH:MM' });
  }
  if (startDate != null && !isValidDate(startDate)) {
    errors.push({ field: 'startDate', message: 'Start date must be valid' });
  }
  if (endDate != null && !isValidDate(endDate)) {
    errors.push({ field: 'endDate', message: 'End date must be valid' });
  }

  if (errors.length > 0) {
    throw new ValidationError('Invalid availability entry', errors);
  }

  next();
}
