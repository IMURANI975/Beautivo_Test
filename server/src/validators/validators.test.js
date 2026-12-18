import test from 'node:test';
import assert from 'node:assert/strict';
import { validateWorkerProfile } from './workerValidator.js';
import { validateBooking } from './bookingValidator.js';
import { validateAvailabilityEntry } from './availabilityValidator.js';
import { validateWorkerService } from './serviceValidator.js';
import { validateEmailVerification, validateResendVerification } from './authValidator.js';
import { validateWorkerLocation, validateWorkerLocationPayload } from './workerLocationValidator.js';
import { validateReview } from './reviewValidator.js';
import { serializeLocation } from '../services/workerLocationService.js';
import { hashPassword, comparePassword } from '../services/passwordService.js';
import { ValidationError, ForbiddenError, NotFoundError } from '../utils/errors.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function runValidator(validator, body, method = 'POST') {
  let nextCalled = false;
  validator({ body, method }, {}, () => {
    nextCalled = true;
  });
  return nextCalled;
}

test('worker profile validator accepts a valid payload', () => {
  const next = runValidator(validateWorkerProfile, {
    bio: 'Braiding specialist',
    salonName: 'Amina Braid Bar',
    locationCity: 'Nairobi',
    allowsHomeService: true,
    homeServiceFee: 15,
  });

  assert.equal(next, true);
});

test('worker profile validator rejects wrong home-service types', () => {
  assert.throws(
    () => runValidator(validateWorkerProfile, { allowsHomeService: 'yes' }),
    (error) => error instanceof ValidationError && error.details.length === 1,
  );
});

test('worker location validator cleans place data and never accepts a worker ID as location ownership', () => {
  const location = validateWorkerLocationPayload({
    workerId: 999,
    locationType: 'salon',
    address: '  12   Main Street ',
    latitude: 0,
    longitude: 0,
    googlePlaceId: 'place-id',
    isPublic: true,
  });

  assert.equal(location.address, '12 Main Street');
  assert.equal(location.latitude, 0);
  assert.equal(Object.hasOwn(location, 'workerId'), false);
});

test('worker location validator accepts service areas without precise home details', () => {
  const location = validateWorkerLocationPayload({
    locationType: 'home_service',
    serviceArea: '  Kigali and nearby areas ',
    isPublic: false,
  });

  assert.equal(location.serviceArea, 'Kigali and nearby areas');
  assert.equal(location.address, null);
  assert.equal(location.latitude, null);
  assert.equal(location.longitude, null);
});

test('worker location validator rejects invalid coordinates and private home coordinates', () => {
  assert.throws(
    () => validateWorkerLocationPayload({
      locationType: 'salon',
      address: 'Main Street',
      latitude: 91,
      longitude: 0,
      isPublic: true,
    }),
    (error) => error instanceof ValidationError && error.details.some((detail) => detail.field === 'latitude'),
  );
  assert.throws(
    () => validateWorkerLocationPayload({
      locationType: 'home_service',
      serviceArea: 'Kigali',
      latitude: -1.9,
      longitude: 30.1,
      isPublic: true,
    }),
    (error) => error instanceof ValidationError && error.details.some((detail) => detail.field === 'location'),
  );
});

test('worker location middleware returns validated fields for request processing', () => {
  const request = {
    body: {
      locationType: 'home_service',
      serviceArea: 'Kigali',
      isPublic: true,
      workerProfileId: 900,
    },
  };
  let nextCalled = false;
  validateWorkerLocation(request, {}, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(Object.hasOwn(request.validatedLocation, 'workerProfileId'), false);
});

test('home-service public serialization strips address and precise coordinates', () => {
  const location = serializeLocation({
    location_type: 'home_service',
    address: 'Private home address',
    service_area: 'Kigali',
    latitude: '-1.90000000',
    longitude: '30.10000000',
  });

  assert.equal(location.address, null);
  assert.equal(location.serviceArea, 'Kigali');
  assert.equal(location.latitude, null);
  assert.equal(location.longitude, null);
});

test('booking validator accepts a salon booking', () => {
  const next = runValidator(validateBooking, {
    workerProfileId: 3,
    workerServiceId: 1,
    serviceType: 'salon',
    scheduledDate: '2026-11-20',
    startTime: '10:30',
  });

  assert.equal(next, true);
});

test('booking validator requires an address for home visits', () => {
  assert.throws(
    () =>
      runValidator(validateBooking, {
        workerProfileId: 3,
        workerServiceId: 1,
        serviceType: 'home',
        scheduledDate: '2026-11-20',
        startTime: '10:30',
      }),
    (error) =>
      error instanceof ValidationError && error.details.some((detail) => detail.field === 'addressId'),
  );
});

test('booking validator rejects malformed times', () => {
  assert.throws(
    () =>
      runValidator(validateBooking, {
        workerProfileId: 3,
        workerServiceId: 1,
        serviceType: 'salon',
        scheduledDate: '2026-11-20',
        startTime: '25:99',
      }),
    ValidationError,
  );
});

test('review validator normalizes multipart fields and enforces rating and text bounds', () => {
  const request = { body: { bookingId: '12', rating: '5', comment: '  Great visit  ' } };
  let nextCalled = false;
  validateReview(request, {}, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.deepEqual(request.body, { bookingId: 12, rating: 5, comment: 'Great visit' });

  assert.throws(
    () => runValidator(validateReview, { bookingId: '12', rating: '6', comment: '' }),
    (error) => error instanceof ValidationError && error.details.some((detail) => detail.field === 'rating'),
  );
  assert.throws(
    () => runValidator(validateReview, { bookingId: '12', rating: '4', comment: 'x'.repeat(2001) }),
    (error) => error instanceof ValidationError && error.details.some((detail) => detail.field === 'comment'),
  );
});

test('availability validator rejects an out-of-range day', () => {
  assert.throws(
    () => runValidator(validateAvailabilityEntry, { dayOfWeek: 9, startTime: '09:00', endTime: '17:00' }),
    ValidationError,
  );
});

test('service validator requires all fields when creating', () => {
  assert.throws(() => runValidator(validateWorkerService, { price: 20 }, 'POST'), ValidationError);
});

test('service validator allows partial updates', () => {
  const next = runValidator(validateWorkerService, { price: 45 }, 'PUT');
  assert.equal(next, true);
});

test('service validator rejects an empty update', () => {
  assert.throws(() => runValidator(validateWorkerService, {}, 'PUT'), ValidationError);
});

test('email verification validator requires a valid email and five-digit code', () => {
  assert.equal(
    runValidator(validateEmailVerification, { email: 'person@example.com', otp: '01234' }),
    true,
  );
  assert.throws(
    () => runValidator(validateEmailVerification, { email: 'person@example.com', otp: '1234x' }),
    (error) => error instanceof ValidationError && error.details.some((detail) => detail.field === 'otp'),
  );
});

test('resend verification validator rejects malformed email addresses', () => {
  assert.throws(
    () => runValidator(validateResendVerification, { email: 'not-an-email' }),
    (error) => error instanceof ValidationError && error.details.some((detail) => detail.field === 'email'),
  );
});

test('passwords hash and verify with bcrypt', async () => {
  const hash = await hashPassword('Beautivo123!');
  assert.notEqual(hash, 'Beautivo123!');
  assert.equal(await comparePassword('Beautivo123!', hash), true);
  assert.equal(await comparePassword('wrong-password', hash), false);
});

test('operational errors carry status codes', () => {
  const forbidden = new ForbiddenError('nope');
  assert.equal(forbidden.statusCode, 403);
  assert.equal(forbidden.code, 'FORBIDDEN');
  assert.equal(forbidden.isOperational, true);

  const notFound = new NotFoundError();
  assert.equal(notFound.statusCode, 404);
});

test('asyncHandler forwards rejected promises to next', async () => {
  const wrapped = asyncHandler(async () => {
    throw new Error('boom');
  });

  let forwarded = null;
  wrapped({}, {}, (error) => {
    forwarded = error;
  });

  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(forwarded?.message, 'boom');
});
