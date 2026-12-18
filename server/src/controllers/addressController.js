import { addAddress, listAddresses, getAddress } from '../services/addressService.js';

export async function createAddress(req, res) {
  const address = await addAddress(req.user.userId, req.body);
  res.status(201).json({ success: true, data: address });
}

export async function getUserAddresses(req, res) {
  const addresses = await listAddresses(req.user.userId);
  res.json({ success: true, data: addresses });
}

export async function getAddressById(req, res) {
  const address = await getAddress(req.params.id);
  res.json({ success: true, data: address });
}
