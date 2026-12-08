import { Router, type Request, type Response } from 'express';
import { logger } from '../shared/logger.ts';
import type { UpdateProfileInput } from './profile.model.ts';
import { getPrimaryProfile, updateProfile } from './profile.sql.ts';

export const profileRouter = Router();

function parseUpdateProfile(body: unknown): UpdateProfileInput | null {
    if (typeof body !== 'object' || body === null) return null;
    const data = body as Record<string, unknown>;
    const input: UpdateProfileInput = {};

    if (data.full_name !== undefined) {
        if (typeof data.full_name !== 'string' || data.full_name.trim().length < 2) {
            return null;
        }
        input.full_name = data.full_name.trim();
    }

    if (data.headline !== undefined) {
        if (typeof data.headline !== 'string' || data.headline.trim().length === 0) {
            return null;
        }
        input.headline = data.headline.trim();
    }

    if (data.bio !== undefined) {
        if (typeof data.bio !== 'string' || data.bio.trim().length === 0) {
            return null;
        }
        input.bio = data.bio.trim();
    }

    if (data.github_url !== undefined) {
        input.github_url = typeof data.github_url === 'string' ? data.github_url : null;
    }

    if (data.linkedin_url !== undefined) {
        input.linkedin_url =
            typeof data.linkedin_url === 'string' ? data.linkedin_url : null;
    }

    return input;
}

// GET /api/profiles
profileRouter.get('/', async (_req: Request, res: Response): Promise<void> => {
    try {
        const profile = await getPrimaryProfile();
        if (!profile) {
            res.status(404).json({ error: 'Perfil no encontrado' });
            return;
        }
        res.status(200).json(profile);
    } catch (error: unknown) {
        logger.error('Error al obtener perfil principal', error);
        res.status(500).json({ error: 'Error interno al consultar el perfil' });
    }
});

// PUT /api/profiles/:id
profileRouter.put('/:id', async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'ID de perfil inválido' });
        return;
    }

    const parsed = parseUpdateProfile(req.body as unknown);
    if (!parsed) {
        res.status(400).json({ error: 'Datos de perfil inválidos' });
        return;
    }

    try {
        const updated = await updateProfile(id, parsed);
        if (!updated) {
            res.status(404).json({ error: 'Perfil no encontrado' });
            return;
        }
        res.status(200).json(updated);
    } catch (error: unknown) {
        logger.error('Error al actualizar perfil', error);
        res.status(500).json({ error: 'Error interno al actualizar el perfil' });
    }
});