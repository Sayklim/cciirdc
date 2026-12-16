import '@testing-library/jest-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import MessageForm from '../components/forms/MessageForm';
import { ApiError } from '../lib/apiConfig';

vi.mock('react-i18next', () => ({
    useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
}));
const send = vi.fn();
vi.mock('../services/messageService', () => ({ messageService: { send: (m: unknown) => send(m) } }));

const labels = { name: 'Name', email: 'Email', subject: 'Subject', message: 'Message', submit: 'Send' };
const fill = (name: string, email: string, message: string) => {
    fireEvent.change(screen.getByLabelText(/^Name/), { target: { value: name } });
    fireEvent.change(screen.getByLabelText(/^Email/), { target: { value: email } });
    fireEvent.change(screen.getByLabelText(/^Message/), { target: { value: message } });
};

beforeEach(() => send.mockReset());

describe('MessageForm', () => {
    it('blocks submission and focuses the first invalid field', () => {
        render(<MessageForm kind="contact" labels={labels} />);
        fireEvent.click(screen.getByRole('button', { name: /Send/ }));
        expect(send).not.toHaveBeenCalled();
        expect(screen.getAllByRole('alert').length).toBeGreaterThanOrEqual(2);
        expect(screen.getByLabelText(/^Name/)).toHaveFocus();
    });

    it('rejects a malformed email', () => {
        render(<MessageForm kind="contact" labels={labels} />);
        fill('Abebe', 'not-an-email', 'A sufficiently long message');
        fireEvent.click(screen.getByRole('button', { name: /Send/ }));
        expect(send).not.toHaveBeenCalled();
        expect(screen.getByText('form.invalidEmail')).toBeInTheDocument();
    });

    it('sends a valid message, shows confirmation and clears the form', async () => {
        send.mockResolvedValueOnce(undefined);
        render(<MessageForm kind="contact" labels={labels} />);
        fill('Abebe', 'abebe@example.test', 'Please contact me about testing.');
        fireEvent.click(screen.getByRole('button', { name: /Send/ }));
        await waitFor(() => expect(screen.getByText('form.success')).toBeInTheDocument());
        expect(send).toHaveBeenCalledWith(expect.objectContaining({ kind: 'contact', name: 'Abebe', email: 'abebe@example.test', website: '' }));
        expect(screen.getByLabelText(/^Name/)).toHaveValue('');
    });

    it('explains rate limiting and generic failures differently', async () => {
        send.mockRejectedValueOnce(new ApiError('Too many messages', 429));
        render(<MessageForm kind="contact" labels={labels} />);
        fill('Abebe', 'abebe@example.test', 'Please contact me about testing.');
        fireEvent.click(screen.getByRole('button', { name: /Send/ }));
        await waitFor(() => expect(screen.getByText('form.rateLimited')).toBeInTheDocument());

        send.mockRejectedValueOnce(new ApiError('boom', 500));
        fireEvent.click(screen.getByRole('button', { name: /Send/ }));
        await waitFor(() => expect(screen.getByText('form.error')).toBeInTheDocument());
    });

    it('includes the chosen service in the subject for service inquiries', async () => {
        send.mockResolvedValueOnce(undefined);
        render(<MessageForm kind="service_request" withOrganization serviceOptions={[{ value: 's1', label: 'Cement testing' }]}
            labels={{ ...labels, organization: 'Organization', jobTitle: 'Job', service: 'Service' }} />);
        fill('Abebe', 'abebe@example.test', 'We need cement strength testing.');
        fireEvent.change(screen.getByLabelText('Service'), { target: { value: 's1' } });
        fireEvent.change(screen.getByLabelText('Organization'), { target: { value: 'Cement PLC' } });
        fireEvent.click(screen.getByRole('button', { name: /Send/ }));
        await waitFor(() => expect(send).toHaveBeenCalled());
        expect(send).toHaveBeenCalledWith(expect.objectContaining({ kind: 'service_request', subject: 'Cement testing', organization: 'Cement PLC' }));
    });
});
