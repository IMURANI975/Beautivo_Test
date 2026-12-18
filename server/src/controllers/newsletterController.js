import { subscribeToNewsletter } from '../services/newsletterService.js';

export async function subscribe(req, res) {
  const { email, source } = req.body;
  const subscriber = await subscribeToNewsletter(email, source);

  res.status(201).json({ success: true, data: subscriber });
}
