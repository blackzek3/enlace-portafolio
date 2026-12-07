import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC_DIR = resolve(process.cwd(), 'src');

const FORBIDDEN_TECHNICAL_DIRS = [
  'controllers',
  'models',
  'services',
  'routes',
  'views',
  'helpers',
  'tasks',
];

const EXPECTED_DOMAIN_MODULES = [
  'projects',
  'profiles',
  'technologies',
  'categories',
  'contact',
];

function collectTsFiles(dir: string): string[] {
  const entries = readdirSync(dir);
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      files.push(...collectTsFiles(fullPath));
    } else if (fullPath.endsWith('.ts') || fullPath.endsWith('.tsx')) {
      files.push(fullPath);
    }
  }
  return files;
}

describe('Screaming Architecture & TypeScript estricto', () => {
  it('no contiene carpetas organizadas por capas técnicas ni src/tasks', () => {
    const topEntries = readdirSync(SRC_DIR);
    for (const forbidden of FORBIDDEN_TECHNICAL_DIRS) {
      expect(topEntries).not.toContain(forbidden);
    }
  });

  it('contiene las carpetas funcionales del dominio con su *.model.ts y *.sql.ts', () => {
    for (const domain of EXPECTED_DOMAIN_MODULES) {
      const domainPath = join(SRC_DIR, domain);
      expect(existsSync(domainPath)).toBe(true);

      const files = readdirSync(domainPath);
      expect(files.some((f) => f.endsWith('.model.ts'))).toBe(true);
      expect(files.some((f) => f.endsWith('.sql.ts'))).toBe(true);
    }
  });

  it('no utiliza el tipo explícito any en ningún archivo de src/', () => {
    const tsFiles = collectTsFiles(SRC_DIR);
    const anyPattern = /:\s*any\b|\bas\s+any\b|<any>/;

    for (const file of tsFiles) {
      const content = readFileSync(file, 'utf-8');
      expect(anyPattern.test(content)).toBe(false);
    }
  });
});