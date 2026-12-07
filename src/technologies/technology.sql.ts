import { pool } from '../shared/db.js';
import type {
    ProjectTechnologyDetail,
    Technology,
} from './technology.model.js';

export async function listTechnologies(): Promise<Technology[]> {
    const { rows } = await pool.query<Technology>(
        `SELECT id, name, category_type
     FROM technologies
     ORDER BY name ASC`
    );
    return rows;
}

export async function listTechnologiesByProject(
    projectId: number
): Promise<ProjectTechnologyDetail[]> {
    const { rows } = await pool.query<ProjectTechnologyDetail>(
        `SELECT t.id, t.name, t.category_type, pt.proficiency_level
     FROM technologies t
     INNER JOIN project_technologies pt ON pt.technology_id = t.id
     WHERE pt.project_id = $1
     ORDER BY t.name ASC`,
        [projectId]
    );
    return rows;
}