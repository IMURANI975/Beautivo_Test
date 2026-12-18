import {
  addBreak,
  addTimeOff,
  addWorkingHour,
  editBreak,
  editTimeOff,
  editWorkingHour,
  listBreaks,
  listTimeOff,
  listWorkingHours,
  removeBreak,
  removeTimeOff,
  removeWorkingHour,
} from '../services/availabilityService.js';

export async function getWorkingHours(req, res) {
  const hours = await listWorkingHours(req.user.workerProfileId);
  res.json({ success: true, data: hours });
}

export async function createWorkingHour(req, res) {
  const hour = await addWorkingHour(req.user.workerProfileId, req.body);
  res.status(201).json({ success: true, data: hour });
}

export async function updateWorkingHour(req, res) {
  const hour = await editWorkingHour(req.user.workerProfileId, req.params.id, req.body);
  res.json({ success: true, data: hour });
}

export async function deleteWorkingHour(req, res) {
  await removeWorkingHour(req.user.workerProfileId, req.params.id);
  res.json({ success: true, data: { message: 'Working hour deleted' } });
}

export async function getBreaks(req, res) {
  const breaks = await listBreaks(req.user.workerProfileId);
  res.json({ success: true, data: breaks });
}

export async function createBreak(req, res) {
  const brk = await addBreak(req.user.workerProfileId, req.body);
  res.status(201).json({ success: true, data: brk });
}

export async function updateBreak(req, res) {
  const brk = await editBreak(req.user.workerProfileId, req.params.id, req.body);
  res.json({ success: true, data: brk });
}

export async function deleteBreak(req, res) {
  await removeBreak(req.user.workerProfileId, req.params.id);
  res.json({ success: true, data: { message: 'Break deleted' } });
}

export async function getTimeOff(req, res) {
  const timeOff = await listTimeOff(req.user.workerProfileId);
  res.json({ success: true, data: timeOff });
}

export async function createTimeOff(req, res) {
  const timeOff = await addTimeOff(req.user.workerProfileId, req.body);
  res.status(201).json({ success: true, data: timeOff });
}

export async function updateTimeOff(req, res) {
  const timeOff = await editTimeOff(req.user.workerProfileId, req.params.id, req.body);
  res.json({ success: true, data: timeOff });
}

export async function deleteTimeOff(req, res) {
  await removeTimeOff(req.user.workerProfileId, req.params.id);
  res.json({ success: true, data: { message: 'Time off deleted' } });
}
