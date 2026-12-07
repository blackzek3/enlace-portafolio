import { Router, type Request, type Response } from 'express';
import { logger } from '../shared/logger.ts';
import {
    isProjectStatus,
    type CreateProjectInput,
    type UpdateProjectInput,
} from './project.model.ts';
import {
    createProject,
    deleteProject,
    getProjectById,
    listProjects,
    updateProject,
} from './project.sql.ts';

export const projectRouter = Router();

interface PgDatabaseError {
    code?: string;
    detail?: string;
}

function isPgError(error: unknown): error is PgDatabaseError {
    return typeof error === 'object' && error !== null && 'code' in error;
}

function parsePositiveInt(raw: unknown): number | null {
    const parsed = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isInteger(parsed) || parsed <= 0) {
        return null;
    }
    return parsed;
}

function parseCreateInput(body: unknown): CreateProjectInput | null {
    if (typeof body !== 'object' || body === null) return null;
    const data = body as Record<string, unknown>;

    const profileId = parsePositiveInt(data.profile_id);
    const categoryId = parsePositiveInt(data.category_id);
    const title = typeof data.title === 'string' ? data.title.trim() : '';
    const slug = typeof data.slug === 'string' ? data.slug.trim() : '';
    const description =
        typeof data.description === 'string' ? data.description.trim() : '';

    if (!profileId || !categoryId || title.length < 3 || !slug || !description) {
        return null;
    }

    if (data.status !== undefined && !isProjectStatus(data.status)) {
        return null;
    }

    return {
        profile_id: profileId,
        category_id: categoryId,
        title,
        slug,
        description,
        repo_url: typeof data.repo_url === 'string' ? data.repo_url : null,
        demo_url: typeof data.demo_url === 'string' ? data.demo_url : null,
        status: data.status ?? 'draft',
        featured: typeof data.featured === 'boolean' ? data.featured : false,
    };
}

function parseUpdateInput(body: unknown): UpdateProjectInput | null {
    if (typeof body !== 'object' || body === null) return null;
    const data = body as Record<string, unknown>;
    const input: UpdateProjectInput = {};

    if (data.category_id !== undefined) {
        const categoryId = parsePositiveInt(data.category_id);
        if (!categoryId) return null;
        input.category_id = categoryId;
    }

    if (data.title !== undefined) {
        if (typeof data.title !== 'string' || data.title.trim().length < 3) {
            return null;
        }
        input.title = data.title.trim();
    }

    if (data.slug !== undefined) {
        if (typeof data.slug !== 'string' || data.slug.trim().length === 0) {
            return null;
        }
        input.slug = data.slug.trim();
    }

    if (data.description !== undefined) {
        if (
            typeof data.description !== 'string' ||
            data.description.trim().length === 0
        ) {
            return null;
        }
        input.description = data.description.trim();
    }

    if (data.repo_url !== undefined) {
        input.repo_url = typeof data.repo_url === 'string' ? data.repo_url : null;
    }

    if (data.demo_url !== undefined) {
        input.demo_url = typeof data.demo_url === 'string' ? data.demo_url : null;
    }

    if (data.status !== undefined) {
        if (!isProjectStatus(data.status)) return null;
        input.status = data.status;
    }

    if (data.featured !== undefined) {
        if (typeof data.featured !== 'boolean') return null;
        input.featured = data.featured;
    }

    return input;
}

// GET /api/projects
projectRouter.get('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const rawLimit =
            typeof req.query.limit === 'string' ? Number(req.query.limit) : 50;
        const rawOffset =
            typeof req.query.offset === 'string' ? Number(req.query.offset) : 0;
        const limit =
            Number.isInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 50;
        const offset = Number.isInteger(rawOffset) && rawOffset >= 0 ? rawOffset : 0;

        logger.debug('Listando proyectos', { limit, offset });
        const projects = await listProjects(limit, offset);
        res.status(200).json(projects);
    } catch (error: unknown) {
        logger.error('Error al listar proyectos', error);
        res.status(500).json({ error: 'Error interno al obtener proyectos' });
    }
});

// GET /api/projects/:id
projectRouter.get('/:id', async (req: Request, res: Response): Promise<void> => {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
        res.status(400).json({ error: 'ID de proyecto inválido' });
        return;
    }

    try {
        const project = await getProjectById(id);
        if (!project) {
            res.status(404).json({ error: 'Proyecto no encontrado' });
            return;
        }
        res.status(200).json(project);
    } catch (error: unknown) {
        logger.error('Error al obtener proyecto por ID', error);
        res.status(500).json({ error: 'Error interno al consultar el proyecto' });
    }
});

// POST /api/projects
projectRouter.post('/', async (req: Request, res: Response): Promise<void> => {
    const parsed = parseCreateInput(req.body as unknown);
    if (!parsed) {
        res.status(400).json({
            error:
                'Datos inválidos. Verifica profile_id, category_id, title, slug y description.',
        });
        return;
    }

    try {
        logger.debug('Creando proyecto', { slug: parsed.slug });
        const created = await createProject(parsed);
        res.status(201).json(created);
    } catch (error: unknown) {
        if (isPgError(error)) {
            if (error.code === '23505') {
                res.status(409).json({ error: 'Ya existe un proyecto con ese slug' });
                return;
            }
            if (error.code === '23503' || error.code === '23514') {
                res
                    .status(400)
                    .json({ error: 'Violación de restricción en base de datos' });
                return;
            }
        }
        logger.error('Error al crear proyecto', error);
        res.status(500).json({ error: 'Error interno al crear el proyecto' });
    }
});

// PUT /api/projects/:id
projectRouter.put('/:id', async (req: Request, res: Response): Promise<void> => {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
        res.status(400).json({ error: 'ID de proyecto inválido' });
        return;
    }

    const parsed = parseUpdateInput(req.body as unknown);
    if (!parsed) {
        res.status(400).json({ error: 'Campos de actualización inválidos' });
        return;
    }

    try {
        const updated = await updateProject(id, parsed);
        if (!updated) {
            res.status(404).json({ error: 'Proyecto no encontrado' });
            return;
        }
        res.status(200).json(updated);
    } catch (error: unknown) {
        if (isPgError(error) && (error.code === '23505' || error.code === '23514')) {
            res
                .status(400)
                .json({ error: 'Datos duplicados o fuera de formato permitido' });
            return;
        }
        logger.error('Error al actualizar proyecto', error);
        res.status(500).json({ error: 'Error interno al actualizar el proyecto' });
    }
});

// DELETE /api/projects/:id
projectRouter.delete(
    '/:id',
    async (req: Request, res: Response): Promise<void> => {
        const id = parsePositiveInt(req.params.id);
        if (!id) {
            res.status(400).json({ error: 'ID de proyecto inválido' });
            return;
        }

        try {
            const deleted = await deleteProject(id);
            if (!deleted) {
                res.status(404).json({ error: 'Proyecto no encontrado' });
                return;
            }
            res.status(204).send();
        } catch (error: unknown) {
            logger.error('Error al eliminar proyecto', error);
            res.status(500).json({ error: 'Error interno al eliminar el proyecto' });
        }
    }
);