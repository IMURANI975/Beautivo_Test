import { ValidationError } from '../utils/errors.js';

function validateEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(password) {
  return typeof password === 'string' && password.length >= 8;
}

function validateName(name) {
  return typeof name === 'string' && name.trim().length >= 1;
}

export function validateRegister(req, _res, next) {
  const { firstName, lastName, email, password, role } = req.body;
  const errors = [];

  if (!validateName(firstName)) {
    errors.push({ field: 'firstName', message: 'First name is required' });
  }
  if (!validateName(lastName)) {
    errors.push({ field: 'lastName', message: 'Last name is required' });
  }
  if (!validateEmail(email)) {
    errors.push({ field: 'email', message: 'Valid email is required' });
  }
  if (!validatePassword(password)) {
    errors.push({ field: 'password', message: 'Password must be at least 8 characters' });
  }
  if (role && !['customer', 'worker'].includes(role)) {
    errors.push({ field: 'role', message: 'Role must be customer or worker' });
  }

  if (errors.length > 0) {
    throw new ValidationError('Invalid registration data', errors);
  }

  next();
}

export function validateLogin(req, _res, next) {
  const { email, password } = req.body;
  const errors = [];

  if (!validateEmail(email)) {
    errors.push({ field: 'email', message: 'Valid email is required' });
  }
  if (!validatePassword(password)) {
    errors.push({ field: 'password', message: 'Password must be at least 8 characters' });
  }

  if (errors.length > 0) {
    throw new ValidationError('Invalid login data', errors);
  }

  next();
}

export function validateResendVerification(req, _res, next) {
  if (!validateEmail(req.body.email)) {
    throw new ValidationError('Valid email is required', [
      { field: 'email', message: 'Valid email is required' },
    ]);
  }
  next();
}

export function validateEmailVerification(req, _res, next) {
  const errors = [];
  if (!validateEmail(req.body.email)) {
    errors.push({ field: 'email', message: 'Valid email is required' });
  }
  if (typeof req.body.otp !== 'string' || !/^\d{5}$/.test(req.body.otp)) {
    errors.push({ field: 'otp', message: 'Verification code must contain 5 digits' });
  }
  if (errors.length) {
    throw new ValidationError('Invalid verification data', errors);
  }
  next();
}
