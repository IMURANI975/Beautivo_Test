import {
  getBreaks,
  getTimeOff,
  getWorkingHours,
  createBreak,
  createTimeOff,
  createWorkingHour,
  deleteBreak,
  deleteTimeOff,
  deleteWorkingHour,
  getWorkingHourById,
  getBreakById,
  getTimeOffById,
  updateBreak,
  updateTimeOff,
  updateWorkingHour,
} from '../repositories/availabilityRepository.js';
import { NotFoundError, ValidationError, ForbiddenError } from '../utils/errors.js';

function validateDayOfWeek(dayOfWeek) {
  return Number.isInteger(dayOfWeek) && dayOfWeek >= 0 && dayOfWeek <= 6;
}

function assertOwner(entry, workerProfileId, label) {
  if (!entry) {
    throw new NotFoundError(`${label} not found`);
  }
  if (entry.worker_profile_id !== workerProfileId) {
    throw new ForbiddenError(`Cannot modify another worker ${label.toLowerCase()}`);
  }
  return entry;
}

export async function listWorkingHours(workerProfileId) {
  return getWorkingHours(workerProfileId);
}

export async function addWorkingHour(workerProfileId, payload) {
  const { dayOfWeek, startTime, endTime } = payload;
  if (!validateDayOfWeek(dayOfWeek)) {
    throw new ValidationError('Invalid day of week', [{ field: 'dayOfWeek', message: 'Day of week must be between 0 and 6' }]);
  }
  return createWorkingHour(workerProfileId, dayOfWeek, startTime, endTime);
}

export async function editWorkingHour(workerProfileId, id, payload) {
  const hour = await getWorkingHourById(id);
  assertOwner(hour, workerProfileId, 'Working hour');
  return updateWorkingHour(id, payload);
}

export async function removeWorkingHour(workerProfileId, id) {
  const hour = await getWorkingHourById(id);
  assertOwner(hour, workerProfileId, 'Working hour');
  await deleteWorkingHour(id);
}

export async function listBreaks(workerProfileId) {
  return getBreaks(workerProfileId);
}

export async function addBreak(workerProfileId, payload) {
  return createBreak(workerProfileId, payload.dayOfWeek, payload.startTime, payload.endTime, payload.description);
}

export async function editBreak(workerProfileId, id, payload) {
  const existing = await getBreakById(id);
  assertOwner(existing, workerProfileId, 'Break');
  return updateBreak(id, payload);
}

export async function removeBreak(workerProfileId, id) {
  const existing = await getBreakById(id);
  assertOwner(existing, workerProfileId, 'Break');
  await deleteBreak(id);
}

export async function listTimeOff(workerProfileId) {
  return getTimeOff(workerProfileId);
}

export async function addTimeOff(workerProfileId, payload) {
  if (!payload.startDate || !payload.endDate) {
    throw new ValidationError('Time off requires startDate and endDate');
  }
  return createTimeOff(workerProfileId, payload.startDate, payload.endDate, payload.reason);
}

export async function editTimeOff(workerProfileId, id, payload) {
  const existing = await getTimeOffById(id);
  assertOwner(existing, workerProfileId, 'Time off entry');
  return updateTimeOff(id, payload);
}

export async function removeTimeOff(workerProfileId, id) {
  const existing = await getTimeOffById(id);
  assertOwner(existing, workerProfileId, 'Time off entry');
  await deleteTimeOff(id);
}
