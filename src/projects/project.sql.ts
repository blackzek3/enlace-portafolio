import { pool } from '../shared/db.ts';
import type {
    CreateProjectInput,
    Project,
    UpdateProjectInput,
} from './project.model.ts';

const PROJECT_COLUMNS = `
  id,
  profile_id,
  category_id,
  title,
  slug,
  description,
  repo_url,
  demo_url,
  status,
  featured,
  created_at,
  updated_at
`;

export async function listProjects(limit = 50, offset = 0): Promise<Project[]> {
    const { rows } = await pool.query<Project>(
        `SELECT ${PROJECT_COLUMNS}
     FROM projects
     ORDER BY id DESC
     LIMIT $1 OFFSET $2`,
        [limit, offset]
    );
    return rows;
}

export async function getProjectById(id: number): Promise<Project | null> {
    const { rows } = await pool.query<Project>(
        `SELECT ${PROJECT_COLUMNS}
     FROM projects
     WHERE id = $1`,
        [id]
    );
    return rows[0] ?? null;
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
    const { rows } = await pool.query<Project>(
        `INSERT INTO projects (
       profile_id,
       category_id,
       title,
       slug,
       description,
       repo_url,
       demo_url,
       status,
       featured
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING ${PROJECT_COLUMNS}`,
        [
            input.profile_id,
            input.category_id,
            input.title,
            input.slug,
            input.description,
            input.repo_url ?? null,
            input.demo_url ?? null,
            input.status ?? 'draft',
            input.featured ?? false,
        ]
    );

    const created = rows[0];
    if (!created) {
        throw new Error('No se pudo recuperar el proyecto recién creado');
    }
    return created;
}

export async function updateProject(
    id: number,
    input: UpdateProjectInput
): Promise<Project | null> {
    const { rows } = await pool.query<Project>(
        `UPDATE projects
     SET category_id = COALESCE($2, category_id),
         title       = COALESCE($3, title),
         slug        = COALESCE($4, slug),
         description = COALESCE($5, description),
         repo_url    = COALESCE($6, repo_url),
         demo_url    = COALESCE($7, demo_url),
         status      = COALESCE($8, status),
         featured    = COALESCE($9, featured),
         updated_at  = NOW()
     WHERE id = $1
     RETURNING ${PROJECT_COLUMNS}`,
        [
            id,
            input.category_id ?? null,
            input.title ?? null,
            input.slug ?? null,
            input.description ?? null,
            input.repo_url ?? null,
            input.demo_url ?? null,
            input.status ?? null,
            input.featured ?? null,
        ]
    );

    return rows[0] ?? null;
}

export async function deleteProject(id: number): Promise<boolean> {
    const result = await pool.query('DELETE FROM projects WHERE id = $1', [id]);
    return (result.rowCount ?? 0) > 0;
}