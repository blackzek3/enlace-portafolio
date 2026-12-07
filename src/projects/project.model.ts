export const PROJECT_STATUSES = ['draft', 'published', 'archived'] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface Project {
    id: number;
    profile_id: number;
    category_id: number;
    title: string;
    slug: string;
    description: string;
    repo_url: string | null;
    demo_url: string | null;
    status: ProjectStatus;
    featured: boolean;
    created_at: string;
    updated_at: string;
}

export interface CreateProjectInput {
    profile_id: number;
    category_id: number;
    title: string;
    slug: string;
    description: string;
    repo_url?: string | null;
    demo_url?: string | null;
    status?: ProjectStatus;
    featured?: boolean;
}

export interface UpdateProjectInput {
    category_id?: number;
    title?: string;
    slug?: string;
    description?: string;
    repo_url?: string | null;
    demo_url?: string | null;
    status?: ProjectStatus;
    featured?: boolean;
}

export function isProjectStatus(value: unknown): value is ProjectStatus {
    return (
        typeof value === 'string' &&
        (PROJECT_STATUSES as readonly string[]).includes(value)
    );
}