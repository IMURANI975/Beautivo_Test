import { env } from '../config/env.js';

const BREVO_EMAIL_API_URL = 'https://api.brevo.com/v3/smtp/email';
const REQUEST_TIMEOUT_MS = 10_000;

async function sendTransactionalEmail({ recipient, subject, text, html, category }) {
  if (!env.brevo.apiKey || !env.brevo.senderEmail) {
    throw new Error('Brevo email is not configured. Set BREVO_API_KEY and BREVO_SENDER_EMAIL.');
  }

  let response;
  try {
    response = await fetch(BREVO_EMAIL_API_URL, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': env.brevo.apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: env.brevo.senderName, email: env.brevo.senderEmail },
        to: [{ email: recipient }],
        subject,
        textContent: text,
        htmlContent: html,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    console.error(`[Email] Brevo ${category} request failed due to a network or timeout error.`);
    throw new Error('Brevo email delivery failed due to a network or timeout error.', { cause: error });
  }

  if (!response.ok) {
    console.error(`[Email] Brevo ${category} request failed with HTTP ${response.status}.`);
    throw new Error(`Brevo email delivery failed with HTTP ${response.status}.`);
  }

  console.info(`[Email] Brevo accepted ${category} email.`);
}

export async function sendVerificationEmail(email, otp) {
  const html = `
    <div style="background:#fff5f7;padding:32px;font-family:Arial,sans-serif;color:#1f2937">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #ffe6ec;border-radius:20px;padding:36px">
        <p style="margin:0 0 24px;color:#c04167;font-size:14px;font-weight:700;letter-spacing:2px">BEAUTIVO</p>
        <h1 style="margin:0 0 12px;font-size:24px">Verify your email address</h1>
        <p style="margin:0 0 24px;color:#4b5563;line-height:1.6">Enter this 5-digit code to finish creating your Beautivo account. It expires in 10 minutes.</p>
        <div style="margin:0 0 24px;padding:18px;border-radius:12px;background:#fff5f7;color:#9d2f51;text-align:center;font-size:32px;font-weight:700;letter-spacing:10px">${otp}</div>
        <p style="margin:0 0 12px;color:#4b5563;line-height:1.6">For your security, never share this code with anyone. Beautivo will never ask you for it.</p>
        <p style="margin:0;color:#6b7280;font-size:13px">If you did not request this email, you can safely ignore it.</p>
      </div>
    </div>`;

  await sendTransactionalEmail({
    recipient: email,
    subject: 'Your Beautivo verification code',
    text: `Your Beautivo verification code is ${otp}. It expires in 10 minutes. Never share this code with anyone.`,
    html,
    category: 'verification',
  });
}

export async function sendBrevoTestEmail() {
  await sendTransactionalEmail({
    recipient: env.brevo.senderEmail,
    subject: 'Beautivo Brevo delivery test',
    text: 'This is a test message confirming that Beautivo can send email through Brevo.',
    html: '<p>This is a test message confirming that Beautivo can send email through Brevo.</p>',
    category: 'delivery test',
  });
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

export async function sendAppointmentEmail(type, appointment) {
  const isWorker = appointment.recipientRole === 'worker';
  const isReminder = type.startsWith('reminder_');
  const reminderLabel = type === 'reminder_24h' ? '24-hour' : '1-hour';
  const subject = type === 'booking_confirmation'
    ? 'Your Beautivo booking request'
    : type === 'worker_new_booking'
      ? 'New Beautivo booking request'
      : `Beautivo ${reminderLabel} appointment reminder`;
  const greeting = appointment.recipientName ? `Hi ${appointment.recipientName},` : 'Hello,';
  const appointmentDetails = `${appointment.serviceName} · ${appointment.scheduledDate} at ${appointment.startTime}`;
  const message = isReminder
    ? `This is your ${reminderLabel} reminder for an appointment ${isWorker ? 'with' : 'at'} ${isWorker ? appointment.customerName : appointment.workerName}.`
    : type === 'booking_confirmation'
      ? `Your booking request with ${appointment.workerName} has been received.`
      : `You have a new booking request from ${appointment.customerName}.`;
  const safeDetails = escapeHtml(appointmentDetails);

  await sendTransactionalEmail({
    recipient: appointment.recipientEmail,
    subject,
    text: `${greeting}\n\n${message}\n${appointmentDetails}\nBooking ${appointment.bookingId}\n\nBeautivo`,
    html: `
      <div style="background:#fff5f7;padding:32px;font-family:Arial,sans-serif;color:#242126">
        <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #f8d7e3;border-radius:20px;padding:36px">
          <p style="margin:0 0 24px;color:#e75480;font-size:14px;font-weight:700;letter-spacing:2px">BEAUTIVO</p>
          <h1 style="margin:0 0 12px;font-size:24px">${escapeHtml(subject)}</h1>
          <p style="margin:0 0 20px;color:#4b5563;line-height:1.6">${escapeHtml(greeting)} ${escapeHtml(message)}</p>
          <p style="margin:0 0 20px;padding:16px;border-radius:12px;background:#fff5f7;color:#242126;line-height:1.6">${safeDetails}<br>Booking ${escapeHtml(appointment.bookingId)}</p>
          <p style="margin:0;color:#6b7280;font-size:13px">Beautivo · Salon &amp; home beauty marketplace</p>
        </div>
      </div>`,
    category: type,
  });
}
