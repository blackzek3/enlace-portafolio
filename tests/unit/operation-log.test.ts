import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
    readOperationLogs,
    recordOperation,
} from '../../src/shared/operation-log.ts';

let tempDir: string;
let logPath: string;

beforeAll(async () => {
    tempDir = await mkdtemp(join(tmpdir(), 'enlace-log-test-'));
    logPath = join(tempDir, 'operations.log');
});

afterAll(async () => {
    await rm(tempDir, { recursive: true, force: true });
});

describe('Log de operaciones con descriptores de archivo (H5.2)', () => {
    it('devuelve arreglo vacío si el archivo aún no existe', async () => {
        const entries = await readOperationLogs(join(tempDir, 'inexistente.log'));
        expect(entries).toEqual([]);
    });

    it('escribe y lee entradas JSONL preservando el orden', async () => {
        await recordOperation(
            { action: 'CREATE', entity: 'projects', entityId: 1, details: 'slug=a' },
            logPath
        );
        await recordOperation(
            { action: 'DELETE', entity: 'projects', entityId: 1 },
            logPath
        );

        const entries = await readOperationLogs(logPath);
        expect(entries).toHaveLength(2);
        expect(entries[0]?.action).toBe('CREATE');
        expect(entries[0]?.entityId).toBe(1);
        expect(entries[0]?.timestamp).toBeTruthy();
        expect(entries[1]?.action).toBe('DELETE');
    });
});