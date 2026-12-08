import { Router, type Request, type Response } from 'express';
import { logger } from '../shared/logger.ts';
import type { CreateContactMessageInput } from './contact.model.ts';
import {
    createContactMessage,
    listContactMessages,
} from './contact.sql.ts';

export const contactRouter = Router();

function parseContactInput(body: unknown): CreateContactMessageInput | null {
    if (typeof body !== 'object' || body === null) return null;
    const data = body as Record<string, unknown>;

    const profileId = Number(data.profile_id ?? 1);
    const senderName =
        typeof data.sender_name === 'string' ? data.sender_name.trim() : '';
    const senderEmail =
        typeof data.sender_email === 'string' ? data.sender_email.trim() : '';
    const subject = typeof data.subject === 'string' ? data.subject.trim() : '';
    const message = typeof data.message === 'string' ? data.message.trim() : '';

    if (
        !Number.isInteger(profileId) ||
        profileId <= 0 ||
        senderName.length < 2 ||
        !senderEmail.includes('@') ||
        subject.length < 2 ||
        message.length < 10
    ) {
        return null;
    }

    return {
        profile_id: profileId,
        sender_name: senderName,
        sender_email: senderEmail,
        subject,
        message,
    };
}

// GET /api/contact
contactRouter.get('/', async (_req: Request, res: Response): Promise<void> => {
    try {
        const messages = await listContactMessages();
        res.status(200).json(messages);
    } catch (error: unknown) {
        logger.error('Error al listar mensajes de contacto', error);
        res.status(500).json({ error: 'Error interno al consultar mensajes' });
    }
});

// POST /api/contact
contactRouter.post('/', async (req: Request, res: Response): Promise<void> => {
    const parsed = parseContactInput(req.body as unknown);
    if (!parsed) {
        res.status(400).json({
            error: 'Datos inválidos. Verifica nombre, correo, asunto y mensaje (mín. 10 caracteres).',
        });
        return;
    }

    try {
        const created = await createContactMessage(parsed);
        res.status(201).json(created);
    } catch (error: unknown) {
        logger.error('Error al crear mensaje de contacto', error);
        res.status(500).json({ error: 'No se pudo registrar el mensaje' });
    }
});