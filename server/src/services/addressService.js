import { createAddress, getAddressById, getAddressesForUser } from '../repositories/addressRepository.js';
import { ValidationError, NotFoundError } from '../utils/errors.js';

export async function addAddress(userId, payload) {
  if (!payload.addressLine1 || !payload.city || !payload.country) {
    throw new ValidationError('Incomplete address data', [
      { field: 'addressLine1', message: 'Address line 1 is required' },
      { field: 'city', message: 'City is required' },
      { field: 'country', message: 'Country is required' },
    ]);
  }

  return createAddress({
    userId,
    type: payload.type || 'home',
    addressLine1: payload.addressLine1,
    addressLine2: payload.addressLine2,
    city: payload.city,
    state: payload.state,
    postalCode: payload.postalCode,
    country: payload.country,
    latitude: payload.latitude,
    longitude: payload.longitude,
  });
}

export async function listAddresses(userId) {
  return getAddressesForUser(userId);
}

export async function getAddress(id) {
  const address = await getAddressById(id);
  if (!address) {
    throw new NotFoundError('Address not found');
  }
  return address;
}
