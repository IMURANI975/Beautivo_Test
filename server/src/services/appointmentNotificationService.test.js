import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldSkipAppointmentReminder } from './appointmentNotificationService.js';

test('appointment reminders are skipped for terminal booking statuses', () => {
  for (const status of ['cancelled', 'rejected', 'completed']) {
    assert.equal(shouldSkipAppointmentReminder(status), true);
  }
});

test('appointment reminders remain eligible for active bookings', () => {
  for (const status of ['pending', 'confirmed']) {
    assert.equal(shouldSkipAppointmentReminder(status), false);
  }
});
