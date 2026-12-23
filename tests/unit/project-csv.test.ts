import { describe, expect, it } from 'vitest';
import {
    parseProjectsCsv,
    serializeProjectsToCsv,
} from '../../src/projects/project.csv.ts';
import type { Project } from '../../src/projects/project.model.ts';

describe('Importación y exportación CSV (H5.3)', () => {
    it('serializa proyectos escapando comas, comillas y prefijos de fórmula', () => {
        const sample: Project[] = [
            {
                id: 1,
                profile_id: 1,
                category_id: 1,
                title: 'API "Pro", v1',
                slug: 'api-pro',
                description: '=SUMA(A1:A2)',
                repo_url: 'https://github.com/blackzek3/enlace-portafolio',
                demo_url: null,
                status: 'published',
                featured: true,
                created_at: '2026-12-23T00:00:00.000Z',
                updated_at: '2026-12-23T00:00:00.000Z',
            },
        ];

        const csv = serializeProjectsToCsv(sample);
        expect(csv).toContain('"API ""Pro"", v1"');
        expect(csv).toContain("'=SUMA(A1:A2)");

        const parsed = parseProjectsCsv(csv);
        expect(parsed.errors).toEqual([]);
        expect(parsed.valid).toHaveLength(1);
        expect(parsed.valid[0]?.title).toBe('API "Pro", v1');
        expect(parsed.valid[0]?.featured).toBe(true);
        expect(parsed.valid[0]?.demo_url).toBeNull();
    });

    it('reporta filas inválidas y columnas faltantes sin detener el parseo', () => {
        const badHeader = parseProjectsCsv('solo,una\n1,2');
        expect(badHeader.valid).toEqual([]);
        expect(badHeader.errors).toHaveLength(1);

        const mixed = parseProjectsCsv(
            [
                'profile_id,category_id,title,slug,description,status,featured',
                '1,1,Proyecto Bueno,ok-slug,"Desc, con coma",published,true',
                'abc,1,X,,sin datos,invalido,false',
            ].join('\n')
        );

        expect(mixed.valid).toHaveLength(1);
        expect(mixed.valid[0]?.slug).toBe('ok-slug');
        expect(mixed.errors).toHaveLength(1);
        expect(mixed.errors[0]?.row).toBe(3);
    });
});