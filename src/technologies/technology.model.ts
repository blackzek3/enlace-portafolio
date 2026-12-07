export const TECHNOLOGY_CATEGORY_TYPES = [
    'frontend',
    'backend',
    'database',
    'devops',
    'other',
] as const;

export type TechnologyCategoryType = (typeof TECHNOLOGY_CATEGORY_TYPES)[number];

export interface Technology {
    id: number;
    name: string;
    category_type: TechnologyCategoryType;
}

export interface ProjectTechnologyDetail extends Technology {
    proficiency_level: 'beginner' | 'intermediate' | 'advanced';
}