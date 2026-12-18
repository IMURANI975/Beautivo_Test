import { addRefreshToken, getRefreshTokenByTokenId, revokeRefreshToken } from '../repositories/authRepository.js';
import { createAccessToken, createRefreshToken, verifyRefreshToken } from '../services/authService.js';
import { hashPassword, comparePassword } from '../services/passwordService.js';
import { getUserByEmail, getUserById, createUser } from '../repositories/userRepository.js';
import { getWorkerProfileByUserId } from '../repositories/workerRepository.js';
import { sendInitialVerificationCode, resendVerificationCode, verifyEmailCode } from '../services/emailVerificationService.js';
import { AppError, UnauthorizedError, ForbiddenError, ConflictError } from '../utils/errors.js';

const refreshCookieName = 'refreshToken';

function serializeUser(user, workerProfileId) {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
    firstName: user.first_name,
    lastName: user.last_name,
  };

  if (user.role === 'worker') {
    payload.workerProfileId = workerProfileId ?? null;
  }

  return payload;
}

function buildCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api/v1/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

function validRole(role) {
  return role === 'customer' || role === 'worker';
}

export async function register(req, res) {
  const { firstName, lastName, email, password, role } = req.body;
  const normalizedEmail = email.trim().toLowerCase();
  const userRole = role && validRole(role) ? role : 'customer';

  const existing = await getUserByEmail(normalizedEmail);
  if (existing) {
    throw new ConflictError('Email is already registered');
  }

  const passwordHash = await hashPassword(password);
  const user = await createUser({
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email: normalizedEmail,
    passwordHash,
    role: userRole,
    emailVerified: false,
  });

  const verification = await sendInitialVerificationCode(user);
  res.status(201).json({
    success: true,
    data: {
      verificationRequired: true,
      email: user.email,
      emailSent: verification.emailSent,
      expiresAt: verification.expiresAt,
    },
  });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();
  const user = await getUserByEmail(normalizedEmail);

  if (!user || !(await comparePassword(password, user.password_hash))) {
    throw new UnauthorizedError('Invalid email or password');
  }
  if (user.status === 'suspended') {
    throw new ForbiddenError('This account has been suspended');
  }
  if (!user.is_verified) {
    throw new AppError(
      'Email verification is required before signing in',
      403,
      'EMAIL_VERIFICATION_REQUIRED'
    );
  }

  const accessToken = createAccessToken({ userId: user.id, role: user.role });
  const refreshToken = createRefreshToken({ userId: user.id, role: user.role });
  const refreshPayload = verifyRefreshToken(refreshToken);

  await addRefreshToken({
    userId: user.id,
    tokenId: refreshPayload.tokenId,
    token: refreshToken,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  const workerProfile = user.role === 'worker' ? await getWorkerProfileByUserId(user.id) : null;

  res.cookie(refreshCookieName, refreshToken, buildCookieOptions());
  res.json({
    success: true,
    data: { accessToken, user: serializeUser(user, workerProfile?.id ?? null) },
  });
}

export async function me(req, res) {
  const user = await getUserById(req.user.userId);
  if (!user) {
    throw new UnauthorizedError('User not found');
  }
  if (user.status === 'suspended') {
    throw new ForbiddenError('This account has been suspended');
  }
  if (!user.is_verified) {
    throw new AppError(
      'Email verification is required before accessing this account',
      403,
      'EMAIL_VERIFICATION_REQUIRED'
    );
  }

  const workerProfile = user.role === 'worker' ? await getWorkerProfileByUserId(user.id) : null;
  res.json({
    success: true,
    data: { user: serializeUser(user, workerProfile?.id ?? null) },
  });
}

export async function refreshToken(req, res) {
  const token = req.cookies[refreshCookieName];
  if (!token) {
    throw new UnauthorizedError('Refresh token missing');
  }

  const payload = verifyRefreshToken(token);
  const refreshRecord = await getRefreshTokenByTokenId(payload.tokenId);
  if (!refreshRecord || refreshRecord.revoked_at) {
    throw new UnauthorizedError('Refresh token is invalid or revoked');
  }
  const user = await getUserById(payload.userId);
  if (!user) {
    throw new UnauthorizedError('User not found');
  }
  if (user.status === 'suspended') {
    await revokeRefreshToken(refreshRecord.id);
    throw new ForbiddenError('This account has been suspended');
  }
  if (!user.is_verified) {
    await revokeRefreshToken(refreshRecord.id);
    throw new AppError(
      'Email verification is required before signing in',
      403,
      'EMAIL_VERIFICATION_REQUIRED'
    );
  }

  const accessToken = createAccessToken({ userId: payload.userId, role: user.role });
  const newRefreshToken = createRefreshToken({ userId: payload.userId, role: user.role });
  const newRefreshPayload = verifyRefreshToken(newRefreshToken);

  await revokeRefreshToken(refreshRecord.id);
  await addRefreshToken({
    userId: payload.userId,
    tokenId: newRefreshPayload.tokenId,
    token: newRefreshToken,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  res.cookie(refreshCookieName, newRefreshToken, buildCookieOptions());
  res.json({ success: true, data: { accessToken } });
}

export async function logout(req, res) {
  const token = req.cookies[refreshCookieName];
  if (token) {
    try {
      const payload = verifyRefreshToken(token);
      const refreshRecord = await getRefreshTokenByTokenId(payload.tokenId);
      if (refreshRecord) {
        await revokeRefreshToken(refreshRecord.id);
      }
    } catch {
      // The cookie may already be expired or revoked; clearing it below is enough.
    }
  }

  res.clearCookie(refreshCookieName, { path: '/api/v1/auth' });
  res.json({ success: true, data: { message: 'Logged out successfully' } });
}

export async function verifyEmail(req, res) {
  const email = req.body.email.trim().toLowerCase();
  await verifyEmailCode(email, req.body.otp);
  res.json({ success: true, data: { emailVerified: true } });
}

export async function resendVerification(req, res) {
  const email = req.body.email.trim().toLowerCase();
  await resendVerificationCode(email);
  res.json({
    success: true,
    data: { message: 'If an unverified account exists for this address, a new code has been sent.' },
  });
}
