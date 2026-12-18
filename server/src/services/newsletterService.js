import { findSubscriberByEmail, upsertSubscriber } from '../repositories/newsletterRepository.js';

export async function subscribeToNewsletter(email, source = 'footer') {
  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = await findSubscriberByEmail(normalizedEmail);

  await upsertSubscriber({ email: normalizedEmail, source });

  return {
    email: normalizedEmail,
    source,
    alreadySubscribed: Boolean(existing),
  };
}
