import '@testing-library/jest-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ImageUpload from '../components/common/ImageUpload';
import FileUpload from '../components/common/FileUpload';

const uploadFile = vi.fn();
vi.mock('../lib/upload', async () => {
    const actual = await vi.importActual<typeof import('../lib/upload')>('../lib/upload');
    return { ...actual, uploadFile: (f: File) => uploadFile(f) };
});

const choose = (input: HTMLElement, file: File) => fireEvent.change(input, { target: { files: [file] } });
beforeEach(() => uploadFile.mockReset());

describe('ImageUpload', () => {
    it('uploads the image and saves its URL, not its data', async () => {
        uploadFile.mockResolvedValueOnce({ url: '/uploads/abc.png', type: 'image/png', size: 10 });
        const onChange = vi.fn();
        render(<ImageUpload label="Cover" onChange={onChange} />);
        choose(screen.getByLabelText(/Cover: choose an image/), new File(['x'], 'a.png', { type: 'image/png' }));
        await waitFor(() => expect(onChange).toHaveBeenCalledWith('/uploads/abc.png'));
        expect(uploadFile).toHaveBeenCalledTimes(1);
    });

    it('rejects non-image files and oversized images before uploading', async () => {
        const onChange = vi.fn();
        render(<ImageUpload label="Cover" onChange={onChange} />);
        const input = screen.getByLabelText(/Cover: choose an image/);
        choose(input, new File(['<svg/>'], 'a.svg', { type: 'image/svg+xml' }));
        expect(await screen.findByRole('alert')).toHaveTextContent(/PNG, JPEG, WebP or GIF/);
        const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'big.png', { type: 'image/png' });
        choose(input, big);
        await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/larger than 5 MB/));
        expect(uploadFile).not.toHaveBeenCalled();
        expect(onChange).not.toHaveBeenCalled();
    });

    it('shows the server error and keeps the old value when the upload fails', async () => {
        uploadFile.mockRejectedValueOnce(new Error('Unsupported file type'));
        const onChange = vi.fn();
        render(<ImageUpload label="Cover" value="/uploads/old.png" onChange={onChange} />);
        choose(screen.getByLabelText(/Cover: choose an image/), new File(['x'], 'a.png', { type: 'image/png' }));
        expect(await screen.findByRole('alert')).toHaveTextContent('Unsupported file type');
        expect(onChange).not.toHaveBeenCalled();
    });

    it('lets staff remove the image', () => {
        const onChange = vi.fn();
        render(<ImageUpload label="Cover" value="/uploads/old.png" onChange={onChange} />);
        fireEvent.click(screen.getByRole('button', { name: /Remove/ }));
        expect(onChange).toHaveBeenCalledWith('');
    });
});

describe('FileUpload', () => {
    it('uploads a document and reports URL, name and size', async () => {
        uploadFile.mockResolvedValueOnce({ url: '/uploads/doc.pdf', type: 'application/pdf', size: 2048 });
        const onChange = vi.fn();
        const { container } = render(<FileUpload onChange={onChange} />);
        choose(container.querySelector('input[type=file]') as HTMLElement, new File([new Uint8Array(2048)], 'report.pdf', { type: 'application/pdf' }));
        await waitFor(() => expect(onChange).toHaveBeenCalledWith('/uploads/doc.pdf', 'report.pdf', '2.0 KB'));
    });
});
