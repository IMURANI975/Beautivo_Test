import { getHealthStatus } from '../services/healthService.js';

export async function getHealth(req, res) {
  const health = await getHealthStatus();
  const statusCode = health.database === 'connected' ? 200 : 503;

  res.status(statusCode).json({
    success: true,
    data: health,
  });
}
