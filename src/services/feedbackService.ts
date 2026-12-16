import { API_BASE_URL } from '../lib/apiConfig';
import { getAuthHeader } from './userService';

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
        const response = await fetch(`${API_BASE_URL}/feedback`, {
            headers: getAuthHeader()
        });
        if (!response.ok) return [];
        return await response.json();
    },
    submitFeedback: async (feedback: Feedback): Promise<void> => {
        const response = await fetch(`${API_BASE_URL}/feedback`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(feedback)
        });
        if (!response.ok) throw new Error('Failed to submit feedback');
    },
    deleteFeedback: async (id: string): Promise<void> => {
        const response = await fetch(`${API_BASE_URL}/feedback/${id}`, {
            method: 'DELETE',
            headers: getAuthHeader()
        });
        if (!response.ok) throw new Error('Failed to delete feedback');
    }
};
