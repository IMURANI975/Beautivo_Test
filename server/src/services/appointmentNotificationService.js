import { createNotification } from '../repositories/notificationRepository.js';
import {
  claimAppointmentNotificationJob,
  findDueAppointmentNotificationJobIds,
  getAppointmentNotificationJob,
  markAppointmentNotificationJobSent,
  markAppointmentNotificationJobSkipped,
  retryAppointmentNotificationJob,
} from '../repositories/appointmentNotificationRepository.js';
import { sendAppointmentEmail } from './emailService.js';

const terminalBookingStatuses = new Set(['cancelled', 'rejected', 'completed']);
const reminderLabels = {
  reminder_24h: '24-hour reminder',
  reminder_1h: '1-hour reminder',
};

export function shouldSkipAppointmentReminder(bookingStatus) {
  return terminalBookingStatuses.has(bookingStatus);
}

let timer = null;
let activeRun = null;

function getWorkerName(job) {
  return job.salon_name
    || [job.worker_first_name, job.worker_last_name].filter(Boolean).join(' ')
    || 'your professional';
}

async function deliverJob(job) {
  if (job.job_type.startsWith('reminder_') && shouldSkipAppointmentReminder(job.booking_status)) {
    await markAppointmentNotificationJobSkipped(job.id);
    return;
  }

  const isWorker = job.recipient_role === 'worker';
  const recipientEmail = isWorker ? job.worker_email : job.customer_email;
  const recipientName = isWorker ? job.worker_first_name : job.customer_first_name;
  const workerName = getWorkerName(job);
  const appointment = {
    bookingId: job.booking_reference,
    recipientEmail,
    recipientName,
    recipientRole: isWorker ? 'worker' : 'customer',
    workerName,
    customerName: job.customer_name,
    serviceName: job.service_name || 'Beauty service',
    scheduledDate: job.scheduled_date,
    startTime: job.start_time,
  };

  if (job.job_type.startsWith('reminder_')) {
    const label = reminderLabels[job.job_type];
    await createNotification({
      userId: job.recipient_user_id,
      type: 'reminder',
      title: `Upcoming appointment: ${label}`,
      message: isWorker
        ? `Your appointment with ${job.customer_name} for ${appointment.serviceName} is scheduled for ${job.scheduled_date} at ${job.start_time}.`
        : `Your appointment with ${workerName} for ${appointment.serviceName} is scheduled for ${job.scheduled_date} at ${job.start_time}.`,
      metadata: { bookingReference: job.booking_reference },
      dedupeKey: `booking:${job.booking_id}:${job.job_type}:${job.recipient_user_id}`,
    });
  }

  await sendAppointmentEmail(job.job_type, appointment);
  await markAppointmentNotificationJobSent(job.id);
}

async function processDueJobs() {
  const jobIds = await findDueAppointmentNotificationJobIds();
  for (const id of jobIds) {
    if (!(await claimAppointmentNotificationJob(id))) continue;
    try {
      const job = await getAppointmentNotificationJob(id);
      if (!job) {
        await markAppointmentNotificationJobSkipped(id);
        continue;
      }
      await deliverJob(job);
    } catch (error) {
      console.error(`[Appointment notifications] Job ${id} failed; retrying in five minutes:`, error);
      await retryAppointmentNotificationJob(id, error);
    }
  }
}

export function processDueAppointmentNotifications() {
  if (!activeRun) {
    activeRun = processDueJobs().finally(() => {
      activeRun = null;
    });
  }
  return activeRun;
}

export function startAppointmentNotificationScheduler() {
  if (timer) return;
  processDueAppointmentNotifications().catch((error) => {
    console.error('[Appointment notifications] Scheduler run failed:', error);
  });
  timer = setInterval(() => {
    processDueAppointmentNotifications().catch((error) => {
      console.error('[Appointment notifications] Scheduler run failed:', error);
    });
  }, 30_000);
  timer.unref();
}

export async function stopAppointmentNotificationScheduler() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  if (activeRun) {
    try {
      await activeRun;
    } catch (error) {
      console.error('[Appointment notifications] Scheduler stopped after a failed run:', error);
    }
  }
}
