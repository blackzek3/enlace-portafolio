import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import type { Project } from '../../src/projects/project.model.ts';
import { pool } from '../../src/shared/db.ts';

const app = createApp(pool);

let server: Server;
let baseUrl: string;
let testProfileId: number;
let testCategoryId: number;
let createdProjectId: number;
let createdProjectSlug: string;

beforeAll(async () => {
    const uniqueSuffix = Date.now();

    const profileRes = await pool.query<{ id: number }>(
        `INSERT INTO profiles (full_name, headline, bio, email)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
        [
            'Usuario Integración',
            'Full Stack Developer',
            'Perfil temporal para pruebas de integración.',
            `integration-${uniqueSuffix}@enlace-portafolio.dev`,
        ]
    );

    const profile = profileRes.rows[0];
    if (!profile) {
        throw new Error('No se pudo crear el perfil de prueba');
    }
    testProfileId = profile.id;

    const categoryRes = await pool.query<{ id: number }>(
        `INSERT INTO categories (name, slug)
     VALUES ($1, $2)
     RETURNING id`,
        [`Categoria Test ${uniqueSuffix}`, `categoria-test-${uniqueSuffix}`]
    );

    const category = categoryRes.rows[0];
    if (!category) {
        throw new Error('No se pudo crear la categoría de prueba');
    }
    testCategoryId = category.id;

    await new Promise<void>((resolve) => {
        server = app.listen(0, () => {
            const address = server.address() as AddressInfo;
            baseUrl = `http://127.0.0.1:${address.port}`;
            resolve();
        });
    });
});

afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
        server.close((err) => {
            if (err) reject(err);
            else resolve();
        });
    });

    if (createdProjectId) {
        await pool.query('DELETE FROM projects WHERE id = $1', [createdProjectId]);
    }
    if (testCategoryId) {
        await pool.query('DELETE FROM categories WHERE id = $1', [testCategoryId]);
    }
    if (testProfileId) {
        await pool.query('DELETE FROM profiles WHERE id = $1', [testProfileId]);
    }

    await pool.end();
});

describe('API REST CRUD /api/projects (Integración con PostgreSQL)', () => {
    it('POST /api/projects crea un proyecto válido y devuelve 201', async () => {
        createdProjectSlug = `proyecto-test-${Date.now()}`;

        const response = await fetch(`${baseUrl}/api/projects`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                profile_id: testProfileId,
                category_id: testCategoryId,
                title: 'Proyecto Prueba Integración',
                slug: createdProjectSlug,
                description: 'Verificación end-to-end contra PostgreSQL.',
                repo_url: 'https://github.com/blackzek3/enlace-portafolio',
                demo_url: 'https://demo.enlace-portafolio.dev',
                status: 'published',
                featured: true,
            }),
        });

        expect(response.status).toBe(201);
        const body = (await response.json()) as Project;
        expect(body.id).toBeGreaterThan(0);
        expect(body.slug).toBe(createdProjectSlug);
        expect(body.title).toBe('Proyecto Prueba Integración');
        expect(body.status).toBe('published');
        expect(body.featured).toBe(true);

        createdProjectId = body.id;
    });

    it('POST /api/projects rechaza un slug duplicado y devuelve 409', async () => {
        const response = await fetch(`${baseUrl}/api/projects`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                profile_id: testProfileId,
                category_id: testCategoryId,
                title: 'Proyecto Duplicado',
                slug: createdProjectSlug,
                description: 'Intento con slug repetido.',
            }),
        });

        expect(response.status).toBe(409);
    });

    it('GET /api/projects lista los proyectos y devuelve 200', async () => {
        const response = await fetch(`${baseUrl}/api/projects?limit=10&offset=0`);
        expect(response.status).toBe(200);

        const list = (await response.json()) as Project[];
        expect(Array.isArray(list)).toBe(true);
        expect(list.some((item) => item.id === createdProjectId)).toBe(true);
    });

    it('GET /api/projects/:id devuelve el proyecto creado con 200', async () => {
        const response = await fetch(`${baseUrl}/api/projects/${createdProjectId}`);
        expect(response.status).toBe(200);

        const project = (await response.json()) as Project;
        expect(project.id).toBe(createdProjectId);
        expect(project.slug).toBe(createdProjectSlug);
    });

    it('PUT /api/projects/:id actualiza los campos del proyecto y devuelve 200', async () => {
        const response = await fetch(`${baseUrl}/api/projects/${createdProjectId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: 'Proyecto Prueba Actualizado',
                status: 'archived',
                featured: false,
            }),
        });

        expect(response.status).toBe(200);
        const updated = (await response.json()) as Project;
        expect(updated.title).toBe('Proyecto Prueba Actualizado');
        expect(updated.status).toBe('archived');
        expect(updated.featured).toBe(false);
    });

    it('DELETE /api/projects/:id elimina el proyecto con 204 y luego responde 404', async () => {
        const deleteRes = await fetch(
            `${baseUrl}/api/projects/${createdProjectId}`,
            { method: 'DELETE' }
        );
        expect(deleteRes.status).toBe(204);

        const checkRes = await fetch(
            `${baseUrl}/api/projects/${createdProjectId}`
        );
        expect(checkRes.status).toBe(404);
    });
});