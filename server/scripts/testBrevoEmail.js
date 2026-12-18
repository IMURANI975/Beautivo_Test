import { sendBrevoTestEmail } from '../src/services/emailService.js';

try {
  await sendBrevoTestEmail();
  console.log('Brevo accepted the test email. Check the configured sender mailbox and spam folder.');
} catch (error) {
  console.error(`Brevo test email failed: ${error.message}`);
  process.exitCode = 1;
}
