import { ValidationError } from '../utils/errors.js';

function isPositiveDecimal(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isPositiveInt(value) {
  return Number.isInteger(value) && value > 0;
}

export function validateWorkerService(req, _res, next) {
  const { serviceId, price, durationMinutes, isActive } = req.body;
  const isUpdate = req.method === 'PUT';
  const errors = [];

  if (isUpdate) {
    if (serviceId == null && price == null && durationMinutes == null && isActive == null) {
      errors.push({ field: 'body', message: 'Provide at least one field to update' });
    }
    if (serviceId != null && !isPositiveInt(serviceId)) {
      errors.push({ field: 'serviceId', message: 'Service ID must be a positive integer' });
    }
    if (price != null && !isPositiveDecimal(price)) {
      errors.push({ field: 'price', message: 'Price must be a non-negative number' });
    }
    if (durationMinutes != null && !isPositiveInt(durationMinutes)) {
      errors.push({ field: 'durationMinutes', message: 'Duration must be a positive integer' });
    }
  } else {
    if (serviceId == null || !isPositiveInt(serviceId)) {
      errors.push({ field: 'serviceId', message: 'Service ID must be a positive integer' });
    }
    if (price == null || !isPositiveDecimal(price)) {
      errors.push({ field: 'price', message: 'Price must be a non-negative number' });
    }
    if (durationMinutes == null || !isPositiveInt(durationMinutes)) {
      errors.push({ field: 'durationMinutes', message: 'Duration must be a positive integer' });
    }
  }

  if (isActive != null && typeof isActive !== 'boolean') {
    errors.push({ field: 'isActive', message: 'isActive must be a boolean' });
  }

  if (errors.length > 0) {
    throw new ValidationError('Invalid worker service data', errors);
  }

  next();
}
