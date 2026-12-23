import {
    isProjectStatus,
    type CreateProjectInput,
    type Project,
} from './project.model.ts';

const CSV_HEADERS = [
    'profile_id',
    'category_id',
    'title',
    'slug',
    'description',
    'repo_url',
    'demo_url',
    'status',
    'featured',
] as const;

function escapeCsvCell(value: string | number | boolean | null): string {
    if (value === null) {
        return '';
    }
    let text = String(value);
    if (/^[=+\-@\t\r]/.test(text)) {
        text = `'${text}`;
    }
    if (/[",\r\n]/.test(text)) {
        return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
}

export function serializeProjectsToCsv(projects: readonly Project[]): string {
    const lines: string[] = [CSV_HEADERS.join(',')];
    for (const project of projects) {
        lines.push(
            [
                escapeCsvCell(project.profile_id),
                escapeCsvCell(project.category_id),
                escapeCsvCell(project.title),
                escapeCsvCell(project.slug),
                escapeCsvCell(project.description),
                escapeCsvCell(project.repo_url),
                escapeCsvCell(project.demo_url),
                escapeCsvCell(project.status),
                escapeCsvCell(project.featured),
            ].join(',')
        );
    }
    return `${lines.join('\r\n')}\r\n`;
}

export function parseCsvMatrix(rawContent: string): string[][] {
    const content = rawContent.replace(/^\uFEFF/, '');
    const rows: string[][] = [];
    let row: string[] = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < content.length; i += 1) {
        const ch = content[i];
        if (ch === undefined) {
            continue;
        }
        const next = content[i + 1];

        if (inQuotes) {
            if (ch === '"' && next === '"') {
                field += '"';
                i += 1;
            } else if (ch === '"') {
                inQuotes = false;
            } else {
                field += ch;
            }
            continue;
        }

        if (ch === '"') {
            inQuotes = true;
        } else if (ch === ',') {
            row.push(field);
            field = '';
        } else if (ch === '\r' && next === '\n') {
            row.push(field);
            rows.push(row);
            row = [];
            field = '';
            i += 1;
        } else if (ch === '\n' || ch === '\r') {
            row.push(field);
            rows.push(row);
            row = [];
            field = '';
        } else {
            field += ch;
        }
    }

    if (field.length > 0 || row.length > 0) {
        row.push(field);
        rows.push(row);
    }

    return rows.filter((r) => !(r.length === 1 && (r[0] ?? '').trim() === ''));
}

export interface CsvImportError {
    row: number;
    reason: string;
}

export function parseProjectsCsv(content: string): {
    valid: CreateProjectInput[];
    errors: CsvImportError[];
} {
    const matrix = parseCsvMatrix(content);
    const headerRow = matrix[0];
    if (!headerRow) {
        return { valid: [], errors: [{ row: 1, reason: 'CSV vacío' }] };
    }

    const indexOf = (col: string): number =>
        headerRow.findIndex((h) => h.trim().toLowerCase() === col);

    const idxProfile = indexOf('profile_id');
    const idxCategory = indexOf('category_id');
    const idxTitle = indexOf('title');
    const idxSlug = indexOf('slug');
    const idxDesc = indexOf('description');
    const idxRepo = indexOf('repo_url');
    const idxDemo = indexOf('demo_url');
    const idxStatus = indexOf('status');
    const idxFeatured = indexOf('featured');

    if (
        idxProfile < 0 ||
        idxCategory < 0 ||
        idxTitle < 0 ||
        idxSlug < 0 ||
        idxDesc < 0
    ) {
        return {
            valid: [],
            errors: [
                { row: 1, reason: 'Faltan columnas obligatorias en el encabezado' },
            ],
        };
    }

    const valid: CreateProjectInput[] = [];
    const errors: CsvImportError[] = [];

    for (let i = 1; i < matrix.length; i += 1) {
        const r = matrix[i];
        if (!r) {
            continue;
        }
        const rowNumber = i + 1;

        const profileId = Number(r[idxProfile] ?? '');
        const categoryId = Number(r[idxCategory] ?? '');
        const title = (r[idxTitle] ?? '').trim();
        const slug = (r[idxSlug] ?? '').trim();
        const description = (r[idxDesc] ?? '').trim();
        const rawStatus = idxStatus >= 0 ? (r[idxStatus] ?? '').trim() : 'draft';
        const rawFeatured =
            idxFeatured >= 0 ? (r[idxFeatured] ?? '').trim().toLowerCase() : 'false';
        const repoVal = idxRepo >= 0 ? (r[idxRepo] ?? '').trim() : '';
        const demoVal = idxDemo >= 0 ? (r[idxDemo] ?? '').trim() : '';

        if (
            !Number.isInteger(profileId) ||
            profileId <= 0 ||
            !Number.isInteger(categoryId) ||
            categoryId <= 0 ||
            title.length < 3 ||
            !slug ||
            !description ||
            (rawStatus !== '' && !isProjectStatus(rawStatus))
        ) {
            errors.push({ row: rowNumber, reason: 'Campos inválidos o incompletos' });
            continue;
        }

        valid.push({
            profile_id: profileId,
            category_id: categoryId,
            title,
            slug,
            description,
            repo_url: repoVal.length > 0 ? repoVal : null,
            demo_url: demoVal.length > 0 ? demoVal : null,
            status: rawStatus && isProjectStatus(rawStatus) ? rawStatus : 'draft',
            featured: rawFeatured === 'true' || rawFeatured === '1',
        });
    }

    return { valid, errors };
}