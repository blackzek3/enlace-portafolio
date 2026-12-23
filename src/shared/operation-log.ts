import { mkdir, open, type FileHandle } from 'node:fs/promises';
import { dirname } from 'node:path';

export interface OperationLogEntry {
  timestamp: string;
  action: string;
  entity: string;
  entityId?: number | string;
  details?: string;
}

export const DEFAULT_LOG_PATH = 'logs/operations.log';

export async function recordOperation(
  entry: Omit<OperationLogEntry, 'timestamp'>,
  filePath: string = DEFAULT_LOG_PATH
): Promise<void> {
  await mkdir(dirname(filePath), { recursive: true });

  const payload: OperationLogEntry = {
    timestamp: new Date().toISOString(),
    ...entry,
  };
  const line = `${JSON.stringify(payload)}\n`;
  const buffer = Buffer.from(line, 'utf-8');

  let handle: FileHandle | undefined;
  try {
    handle = await open(filePath, 'a');
    let bytesWritten = 0;
    while (bytesWritten < buffer.byteLength) {
      const result = await handle.write(
        buffer,
        bytesWritten,
        buffer.byteLength - bytesWritten
      );
      bytesWritten += result.bytesWritten;
    }
    await handle.sync();
  } finally {
    if (handle !== undefined) {
      await handle.close();
    }
  }
}

export async function readOperationLogs(
  filePath: string = DEFAULT_LOG_PATH
): Promise<OperationLogEntry[]> {
  let handle: FileHandle | undefined;
  try {
    handle = await open(filePath, 'r');
    const content = await handle.readFile({ encoding: 'utf-8' });
    return content
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .map((line) => JSON.parse(line) as OperationLogEntry);
  } catch (error: unknown) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code?: string }).code === 'ENOENT'
    ) {
      return [];
    }
    throw error;
  } finally {
    if (handle !== undefined) {
      await handle.close();
    }
  }
}