import test from 'node:test';
import assert from 'node:assert/strict';
import { getAdminBookings } from './adminService.js';
import { listCustomerBookingHistory, listWorkerBookingHistory } from './bookingService.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';

test('customer booking history rejects invalid pagination and status filters', async () => {
  await assert.rejects(
    listCustomerBookingHistory(1, { page: '0' }),
    ValidationError
  );
  await assert.rejects(
    listCustomerBookingHistory(1, { status: 'unknown' }),
    ValidationError
  );
});

test('worker booking history requires a worker profile', async () => {
  await assert.rejects(
    listWorkerBookingHistory(null, { page: '1' }),
    NotFoundError
  );
});

test('admin booking history validates query filters before querying', async () => {
  await assert.rejects(
    getAdminBookings({ status: 'unknown' }),
    ValidationError
  );
  await assert.rejects(
    getAdminBookings({ limit: '101' }),
    ValidationError
  );
});
