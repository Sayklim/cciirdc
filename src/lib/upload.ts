import { api } from './apiConfig';

export interface UploadedFile { url: string; type: string; size: number }

export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024;

/** Uploads a file to the server and returns its URL (the URL, not the file, is stored in the content). */
export async function uploadFile(file: File): Promise<UploadedFile> {
    const form = new FormData();
    form.append('file', file);
    return (await api.upload<UploadedFile>('/uploads', form)).data;
}
