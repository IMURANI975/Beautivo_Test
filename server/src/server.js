import app from './app.js';
import { env } from './config/env.js';
import { closePool } from './config/database.js';
import {
  startAppointmentNotificationScheduler,
  stopAppointmentNotificationScheduler,
} from './services/appointmentNotificationService.js';

const server = app.listen(env.port, () => {
  console.log(`Beautivo API running on http://localhost:${env.port}`);
  console.log(`Environment: ${env.nodeEnv}`);
  startAppointmentNotificationScheduler();
});

async function shutdown(signal) {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  await stopAppointmentNotificationScheduler();
  server.close(async () => {
    await closePool();
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});
