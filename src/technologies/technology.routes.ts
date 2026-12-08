import { Router, type Request, type Response } from 'express';
import { logger } from '../shared/logger.ts';
import {
    listTechnologies,
    listTechnologiesByProject,
} from './technology.sql.ts';

export const technologyRouter = Router();

// GET /api/technologies
technologyRouter.get('/', async (_req: Request, res: Response): Promise<void> => {
    try {
        const items = await listTechnologies();
        res.status(200).json(items);
    } catch (error: unknown) {
        logger.error('Error al listar tecnologías', error);
        res.status(500).json({ error: 'Error interno al obtener tecnologías' });
    }
});

// GET /api/technologies/project/:projectId
technologyRouter.get(
    '/project/:projectId',
    async (req: Request, res: Response): Promise<void> => {
        const projectId = Number(req.params.projectId);
        if (!Number.isInteger(projectId) || projectId <= 0) {
            res.status(400).json({ error: 'ID de proyecto inválido' });
            return;
        }

        try {
            const items = await listTechnologiesByProject(projectId);
            res.status(200).json(items);
        } catch (error: unknown) {
            logger.error('Error al listar tecnologías del proyecto', error);
            res
                .status(500)
                .json({ error: 'Error interno al consultar tecnologías del proyecto' });
        }
    }
);