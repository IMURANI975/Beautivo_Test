import { randomInt } from 'node:crypto';
import { comparePassword, hashPassword } from './passwordService.js';
import { sendVerificationEmail } from './emailService.js';
import {
  deleteEmailVerification,
  reserveEmailVerification,
  saveEmailVerification,
  withLockedEmailVerification,
} from '../repositories/emailVerificationRepository.js';
import { getUserByEmail } from '../repositories/userRepository.js';
import { AppError } from '../utils/errors.js';

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

function generateOtp() {
  return String(randomInt(10000, 100000));
}

async function createAndSendCode(user, { cooldownMs = null } = {}) {
  const otp = generateOtp();
  const otpHash = await hashPassword(otp);
  const expiresAt = new Date(Date.now() + OTP_TTL_MS);

  if (cooldownMs === null) {
    await saveEmailVerification({ userId: user.id, otpHash, expiresAt });
  } else {
    const reserved = await reserveEmailVerification({
      userId: user.id,
      otpHash,
      expiresAt,
      cooldownMs,
    });
    if (!reserved) return { sent: false, deliveryFailed: false };
  }

  try {
    await sendVerificationEmail(user.email, otp);
    return { sent: true, expiresAt };
  } catch {
    await deleteEmailVerification(user.id);
    return { sent: false, deliveryFailed: true };
  }
}

export async function sendInitialVerificationCode(user) {
  const result = await createAndSendCode(user);
  if (!result.sent) {
    console.error('[Email verification] Delivery failed; registration remains unverified');
    return { emailSent: false, expiresAt: null };
  }
  return { emailSent: true, expiresAt: result.expiresAt };
}

export async function resendVerificationCode(email) {
  const user = await getUserByEmail(email);
  if (!user || user.is_verified || user.status === 'suspended') return;

  const result = await createAndSendCode(user, { cooldownMs: RESEND_COOLDOWN_MS });
  if (result.deliveryFailed) {
    console.error('[Email verification] Resend delivery failed');
  }
}

export async function verifyEmailCode(email, otp) {
  const user = await getUserByEmail(email);
  if (!user || user.is_verified || user.status === 'suspended') {
    throw new AppError('Invalid or expired verification code', 400, 'INVALID_VERIFICATION_CODE');
  }

  const result = await withLockedEmailVerification(user.id, async (connection, record) => {
    if (!record) return 'invalid';

    if (new Date(record.expires_at).getTime() <= Date.now()) {
      await connection.query('DELETE FROM email_verifications WHERE user_id = ?', [user.id]);
      return 'invalid';
    }
    if (record.attempts >= MAX_OTP_ATTEMPTS) return 'invalid';

    if (!(await comparePassword(otp, record.otp_hash))) {
      await connection.query(
        `UPDATE email_verifications SET attempts = attempts + 1
         WHERE user_id = ? AND attempts < ?`,
        [user.id, MAX_OTP_ATTEMPTS]
      );
      return 'invalid';
    }

    await connection.query('UPDATE users SET is_verified = 1 WHERE id = ?', [user.id]);
    await connection.query('DELETE FROM email_verifications WHERE user_id = ?', [user.id]);
    return 'verified';
  });

  if (result !== 'verified') {
    throw new AppError('Invalid or expired verification code', 400, 'INVALID_VERIFICATION_CODE');
  }
}
