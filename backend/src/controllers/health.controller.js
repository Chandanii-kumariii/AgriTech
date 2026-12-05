import { env } from '../config/env.js';

export function getHealthStatus(_req, res) {
  res.status(200).json({
    success: true,
    service: 'KisanIQ Backend API',
    status: 'ok',
    environment: env.nodeEnv,
    integrations: {
      geminiConfigured: Boolean(env.geminiApiKey),
      openMeteoBaseUrl: env.openMeteoBaseUrl,
    },
    timestamp: new Date().toISOString(),
  });
}
