export interface Profile {
    id: number;
    full_name: string;
    headline: string;
    bio: string;
    email: string;
    github_url: string | null;
    linkedin_url: string | null;
    created_at: string;
}

export interface UpdateProfileInput {
    full_name?: string;
    headline?: string;
    bio?: string;
    github_url?: string | null;
    linkedin_url?: string | null;
}