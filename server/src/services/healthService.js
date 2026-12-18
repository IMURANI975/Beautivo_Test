import { testConnection } from '../config/database.js';

export async function getHealthStatus() {
  const timestamp = new Date().toISOString();
  let database = 'disconnected';

  try {
    await testConnection();
    database = 'connected';
  } catch {
    database = 'disconnected';
  }

  return {
    status: 'ok',
    timestamp,
    uptime: process.uptime(),
    database,
  };
}
