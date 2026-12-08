import { pool } from '../shared/db.ts';
import type {
    ContactMessage,
    CreateContactMessageInput,
} from './contact.model.ts';

const CONTACT_COLUMNS = `
  id,
  profile_id,
  sender_name,
  sender_email,
  subject,
  message,
  is_read,
  created_at
`;

export async function listContactMessages(
    limit = 50
): Promise<ContactMessage[]> {
    const { rows } = await pool.query<ContactMessage>(
        `SELECT ${CONTACT_COLUMNS}
     FROM contact_messages
     ORDER BY created_at DESC
     LIMIT $1`,
        [limit]
    );
    return rows;
}

export async function createContactMessage(
    input: CreateContactMessageInput
): Promise<ContactMessage> {
    const { rows } = await pool.query<ContactMessage>(
        `INSERT INTO contact_messages (
       profile_id,
       sender_name,
       sender_email,
       subject,
       message
     )
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${CONTACT_COLUMNS}`,
        [
            input.profile_id,
            input.sender_name,
            input.sender_email,
            input.subject,
            input.message,
        ]
    );
    const created = rows[0];
    if (!created) {
        throw new Error('No se pudo guardar el mensaje de contacto');
    }
    return created;
}