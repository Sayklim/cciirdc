import { api } from '../lib/apiConfig';

export interface Feedback {
    id: string;
    name: string;
    email: string;
    message: string;
    rating: number;
    created_at?: string;
}

export const feedbackService = {
    getAllFeedback: async (): Promise<Feedback[]> => {
        try {
            return (await api.get<Feedback[]>('/feedback')).data;
        } catch {
            return [];
        }
    },
    submitFeedback: async (feedback: Feedback): Promise<void> => {
        await api.post('/feedback', feedback);
    },
    deleteFeedback: async (id: string): Promise<void> => {
        await api.delete(`/feedback/${id}`);
    }
};
