import test from 'node:test';
import assert from 'node:assert/strict';

process.env.BREVO_API_KEY = 'test-api-key';
process.env.BREVO_SENDER_EMAIL = 'sender@example.test';
process.env.BREVO_SENDER_NAME = 'Beautivo Test';

const { sendVerificationEmail, sendAppointmentEmail } = await import('./emailService.js');

function installFetchStub(callback) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = callback;
  return () => {
    globalThis.fetch = originalFetch;
  };
}

test('verification email is sent through Brevo HTTPS with the existing code template', async () => {
  let request;
  const restoreFetch = installFetchStub(async (url, options) => {
    request = { url, options };
    return new Response(JSON.stringify({ messageId: 'message-id' }), { status: 201 });
  });
  const originalInfo = console.info;
  console.info = () => {};

  try {
    await sendVerificationEmail('customer@example.test', '12345');
  } finally {
    restoreFetch();
    console.info = originalInfo;
  }

  assert.equal(request.url, 'https://api.brevo.com/v3/smtp/email');
  assert.equal(request.options.method, 'POST');
  assert.equal(request.options.headers['api-key'], 'test-api-key');
  assert.equal(request.options.signal instanceof AbortSignal, true);
  const body = JSON.parse(request.options.body);
  assert.deepEqual(body.sender, { name: 'Beautivo Test', email: 'sender@example.test' });
  assert.deepEqual(body.to, [{ email: 'customer@example.test' }]);
  assert.equal(body.subject, 'Your Beautivo verification code');
  assert.match(body.textContent, /12345/);
  assert.match(body.htmlContent, /5-digit code/);
});

test('appointment reminders retain their content and report Brevo HTTP failures', async () => {
  const originalError = console.error;
  const originalInfo = console.info;
  console.error = () => {};
  console.info = () => {};
  let requestBody;
  let respondWithError = false;
  const restoreFetch = installFetchStub(async (_url, options) => {
    requestBody = JSON.parse(options.body);
    return respondWithError
      ? new Response('not logged or forwarded', { status: 401 })
      : new Response('', { status: 201 });
  });

  try {
    await sendAppointmentEmail('reminder_24h', {
      bookingId: 'public-reference',
      recipientEmail: 'worker@example.test',
      recipientName: 'Worker',
      recipientRole: 'worker',
      workerName: 'Beauty Studio',
      customerName: 'Customer',
      serviceName: 'Hair styling',
      scheduledDate: '2026-12-20',
      startTime: '10:00',
    });
    assert.equal(requestBody.subject, 'Beautivo 24-hour appointment reminder');
    assert.match(requestBody.textContent, /Booking public-reference/);
    assert.match(requestBody.htmlContent, /Hair styling/);

    respondWithError = true;
    await assert.rejects(
      sendAppointmentEmail('booking_confirmation', {
        recipientEmail: 'customer@example.test',
      }),
      /HTTP 401/
    );
  } finally {
    restoreFetch();
    console.error = originalError;
    console.info = originalInfo;
  }
});
