import { createPool } from '../shared/db.ts';
import { logger } from '../shared/logger.ts';
import { createApp } from './create-app.ts';

const port = Number(process.env.PORT ?? 3000);
const pool = createPool();
const app = createApp(pool);

const server = app.listen(port, () => {
  logger.info(`Servidor API Enlace-portafolio escuchando en el puerto ${port}`);
});

async function shutdown(): Promise<void> {
  server.close();
  await pool.end();
}

process.on('SIGTERM', () => {
  void shutdown();
});

process.on('SIGINT', () => {
  void shutdown();
});