import express, { type Express } from 'express';
import { contactRouter } from '../contact/contact.routes.ts';
import { profileRouter } from '../profiles/profile.routes.ts';
import { projectRouter } from '../projects/project.routes.ts';
import type { Pool } from '../shared/db.ts';
import { technologyRouter } from '../technologies/technology.routes.ts';

export function createApp(pool: Pool): Express {
  const app = express();

  app.locals.pool = pool;
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/api/projects', projectRouter);
  app.use('/api/profiles', profileRouter);
  app.use('/api/technologies', technologyRouter);
  app.use('/api/contact', contactRouter);

  return app;
}