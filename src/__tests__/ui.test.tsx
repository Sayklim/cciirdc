import '@testing-library/jest-dom';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, renderHook } from '@testing-library/react';
import { useState } from 'react';
import { TextField } from '../components/ui/Field';
import Dialog from '../components/ui/Dialog';
import Alert from '../components/ui/Alert';
import { usePageMeta } from '../lib/usePageMeta';

describe('TextField', () => {
    it('connects the label, hint and error to the input', () => {
        render(<TextField label="Email" hint="Work address" error="Enter a valid email address" required />);
        const input = screen.getByLabelText(/Email/);
        expect(input).toBeRequired();
        expect(input).toHaveAttribute('aria-invalid', 'true');
        expect(input).toHaveAccessibleDescription('Work address Enter a valid email address');
        expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email address');
    });

    it('has no error state by default', () => {
        render(<TextField label="Name" />);
        expect(screen.getByLabelText('Name')).not.toHaveAttribute('aria-invalid');
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});

describe('Alert', () => {
    it('announces errors assertively and other tones politely', () => {
        const { rerender } = render(<Alert tone="error">Bad</Alert>);
        expect(screen.getByRole('alert')).toBeInTheDocument();
        rerender(<Alert tone="success">Good</Alert>);
        expect(screen.getByRole('status')).toBeInTheDocument();
    });
});

describe('Dialog', () => {
    const Harness = () => {
        const [open, setOpen] = useState(false);
        return (
            <>
                <button onClick={() => setOpen(true)}>Open it</button>
                <Dialog open={open} title="Details" onClose={() => setOpen(false)} closeLabel="Close details">
                    <button>First</button>
                    <button>Second</button>
                </Dialog>
            </>
        );
    };

    it('is a labelled modal, traps focus, closes on Escape and restores focus', () => {
        render(<Harness />);
        const opener = screen.getByText('Open it');
        opener.focus();
        fireEvent.click(opener);

        const dialog = screen.getByRole('dialog', { name: 'Details' });
        expect(dialog).toHaveAttribute('aria-modal', 'true');

        const close = screen.getByLabelText('Close details');
        const second = screen.getByText('Second');
        expect(document.activeElement).toBe(close); // focus moves into the dialog

        second.focus();
        fireEvent.keyDown(document, { key: 'Tab' }); // from the last element, Tab wraps to the first
        expect(document.activeElement).toBe(close);
        close.focus();
        fireEvent.keyDown(document, { key: 'Tab', shiftKey: true }); // Shift+Tab wraps backwards
        expect(document.activeElement).toBe(second);

        fireEvent.keyDown(document, { key: 'Escape' });
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(document.activeElement).toBe(opener);
    });
});

describe('usePageMeta', () => {
    it('sets the document title and description', () => {
        renderHook(() => usePageMeta('About | CCIIRDC', 'About the center'));
        expect(document.title).toBe('About | CCIIRDC');
        expect(document.querySelector('meta[name="description"]')).toHaveAttribute('content', 'About the center');
    });
});

describe('pickLang', () => {
    it('uses Amharic only when it exists, otherwise falls back to English', async () => {
        const { pickLang } = await import('../lib/utils');
        expect(pickLang(true, 'አማርኛ', 'English')).toBe('አማርኛ');
        expect(pickLang(true, '', 'English')).toBe('English');
        expect(pickLang(true, undefined, 'English')).toBe('English');
        expect(pickLang(false, 'አማርኛ', 'English')).toBe('English');
        expect(pickLang(true, [], ['en'])).toEqual(['en']);
    });
});
