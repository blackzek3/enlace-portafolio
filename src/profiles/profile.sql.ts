import { pool } from '../shared/db.js';
import type { Profile, UpdateProfileInput } from './profile.model.js';

const PROFILE_COLUMNS = `
  id,
  full_name,
  headline,
  bio,
  email,
  github_url,
  linkedin_url,
  created_at
`;

export async function getPrimaryProfile(): Promise<Profile | null> {
    const { rows } = await pool.query<Profile>(
        `SELECT ${PROFILE_COLUMNS}
     FROM profiles
     ORDER BY id ASC
     LIMIT 1`
    );
    return rows[0] ?? null;
}

export async function updateProfile(
    id: number,
    input: UpdateProfileInput
): Promise<Profile | null> {
    const { rows } = await pool.query<Profile>(
        `UPDATE profiles
     SET full_name    = COALESCE($2, full_name),
         headline     = COALESCE($3, headline),
         bio          = COALESCE($4, bio),
         github_url   = COALESCE($5, github_url),
         linkedin_url = COALESCE($6, linkedin_url)
     WHERE id = $1
     RETURNING ${PROFILE_COLUMNS}`,
        [
            id,
            input.full_name ?? null,
            input.headline ?? null,
            input.bio ?? null,
            input.github_url ?? null,
            input.linkedin_url ?? null,
        ]
    );
    return rows[0] ?? null;
}