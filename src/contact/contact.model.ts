export interface ContactMessage {
    id: number;
    profile_id: number;
    sender_name: string;
    sender_email: string;
    subject: string;
    message: string;
    is_read: boolean;
    created_at: string;
}

export interface CreateContactMessageInput {
    profile_id: number;
    sender_name: string;
    sender_email: string;
    subject: string;
    message: string;
}