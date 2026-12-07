export interface Category {
    id: number;
    name: string;
    slug: string;
}

export interface CreateCategoryInput {
    name: string;
    slug: string;
}