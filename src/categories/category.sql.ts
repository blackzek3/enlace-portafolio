import { pool } from '../shared/db.js';
import type { Category, CreateCategoryInput } from './category.model.js';

export async function listCategories(): Promise<Category[]> {
    const { rows } = await pool.query<Category>(
        `SELECT id, name, slug
     FROM categories
     ORDER BY name ASC`
    );
    return rows;
}

export async function createCategory(
    input: CreateCategoryInput
): Promise<Category> {
    const { rows } = await pool.query<Category>(
        `INSERT INTO categories (name, slug)
     VALUES ($1, $2)
     RETURNING id, name, slug`,
        [input.name, input.slug]
    );
    const created = rows[0];
    if (!created) {
        throw new Error('No se pudo crear la categoría');
    }
    return created;
}