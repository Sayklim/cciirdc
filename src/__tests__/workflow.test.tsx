import '@testing-library/jest-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ContentWorkflowPanel from '../components/admin/ContentWorkflowPanel';
import WorkflowManager from '../components/admin/WorkflowManager';
import LoginPage from '../pages/Login';

let permissions: Record<string, boolean> = {};
const login = vi.fn();
const verifyMfa = vi.fn();
vi.mock('../context/AuthContext', () => ({
    useAuth: () => ({
        can: (p: string) => !!permissions[p], login, verifyMfa,
        profile: null, refreshProfile: vi.fn(), mfaEnrollmentRequired: false, user: null,
    }),
}));
const navigate = vi.fn();
vi.mock('react-router-dom', async (orig) => ({ ...(await orig<typeof import('react-router-dom')>()), useNavigate: () => navigate }));

const workflow = {
    listInReview: vi.fn(), listTrash: vi.fn(), setStatus: vi.fn(), restore: vi.fn(), purge: vi.fn(),
    revisions: vi.fn(), restoreRevision: vi.fn(),
};
vi.mock('../services/workflowService', async () => ({
    ...(await vi.importActual<typeof import('../services/workflowService')>('../services/workflowService')),
    workflowService: new Proxy({}, { get: (_t, k: string) => (workflow as Record<string, unknown>)[k] }),
}));

beforeEach(() => {
    Object.values(workflow).forEach((f) => f.mockReset());
    login.mockReset(); verifyMfa.mockReset(); navigate.mockReset();
});

describe('ContentWorkflowPanel', () => {
    it('lets an editor choose only draft or in review, and explains why', () => {
        permissions = { 'content.history': true };
        render(<ContentWorkflowPanel entity="news" status="draft" onStatusChange={() => {}} />);
        const select = screen.getByLabelText('Publishing status');
        expect([...select.querySelectorAll('option')].map((o) => o.textContent)).toEqual(['Draft', 'In review']);
        expect(screen.getByText(/An administrator publishes it/)).toBeInTheDocument();
    });

    it('lets an administrator publish and defaults new items to published', () => {
        permissions = { 'content.publish': true, 'content.edit_published': true };
        render(<ContentWorkflowPanel entity="news" onStatusChange={() => {}} />);
        const select = screen.getByLabelText('Publishing status') as HTMLSelectElement;
        expect(select.value).toBe('published');
        expect([...select.querySelectorAll('option')].map((o) => o.textContent)).toContain('Published');
    });

    it('locks live items for editors', () => {
        permissions = {};
        render(<ContentWorkflowPanel entity="news" id="N-1" status="published" onStatusChange={() => {}} />);
        expect(screen.getByLabelText('Publishing status')).toBeDisabled();
        expect(screen.getByText(/Only an administrator can change a published item/)).toBeInTheDocument();
    });

    it('reports the new status', () => {
        permissions = { 'content.publish': true };
        const onChange = vi.fn();
        render(<ContentWorkflowPanel entity="news" status="draft" onStatusChange={onChange} />);
        fireEvent.change(screen.getByLabelText('Publishing status'), { target: { value: 'in_review' } });
        expect(onChange).toHaveBeenCalledWith('in_review');
    });
});

describe('WorkflowManager', () => {
    const item = { entity: 'news', id: 'N-9', title: 'Cement study', status: 'in_review', updatedBy: 'editor1' };
    it('offers approval to administrators and publishes on click', async () => {
        permissions = { 'content.publish': true, 'content.restore': true };
        workflow.listInReview.mockResolvedValue([item]);
        workflow.setStatus.mockResolvedValue(undefined);
        render(<WorkflowManager />);
        fireEvent.click(await screen.findByRole('button', { name: 'Approve and publish' }));
        await waitFor(() => expect(workflow.setStatus).toHaveBeenCalledWith('news', 'N-9', 'published'));
    });

    it('shows editors the queue without approval buttons', async () => {
        permissions = {};
        workflow.listInReview.mockResolvedValue([item]);
        render(<WorkflowManager />);
        expect(await screen.findByText('Cement study')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Approve and publish' })).not.toBeInTheDocument();
        expect(screen.getByText('Waiting for an administrator')).toBeInTheDocument();
        expect(screen.queryByRole('tab', { name: 'Trash' })).not.toBeInTheDocument();
    });

    it('restores and permanently deletes from the trash (administrators)', async () => {
        permissions = { 'content.restore': true, 'content.purge': true };
        workflow.listInReview.mockResolvedValue([]);
        workflow.listTrash.mockResolvedValue([{ ...item, status: 'draft' }]);
        workflow.restore.mockResolvedValue(undefined);
        vi.spyOn(window, 'confirm').mockReturnValue(true);
        workflow.purge.mockResolvedValue(undefined);
        render(<WorkflowManager />);
        fireEvent.click(await screen.findByRole('tab', { name: 'Trash' }));
        fireEvent.click(await screen.findByRole('button', { name: 'Restore' }));
        await waitFor(() => expect(workflow.restore).toHaveBeenCalledWith('news', 'N-9'));
        fireEvent.click(await screen.findByRole('button', { name: 'Delete forever' }));
        await waitFor(() => expect(workflow.purge).toHaveBeenCalledWith('news', 'N-9'));
    });
});

describe('login with two-factor authentication', () => {
    const fill = (label: string, value: string) => fireEvent.change(screen.getByLabelText(new RegExp(label)), { target: { value } });
    it('asks for the code after the password, then signs in', async () => {
        login.mockResolvedValue({ status: 'mfa', mfaToken: 'tok' });
        verifyMfa.mockResolvedValue({ status: 'ok', user: { id: 'u' } });
        render(<MemoryRouter><LoginPage /></MemoryRouter>);
        fill('Username', 'admin'); fill('Password', 'correct horse battery');
        fireEvent.click(screen.getByRole('button', { name: /Sign in/ }));
        const codeField = await screen.findByLabelText(/Authentication code/);
        expect(screen.queryByLabelText('Password')).not.toBeInTheDocument();
        fireEvent.change(codeField, { target: { value: '123456' } });
        fireEvent.click(screen.getByRole('button', { name: /Verify and sign in/ }));
        await waitFor(() => expect(verifyMfa).toHaveBeenCalledWith('tok', '123456'));
        await waitFor(() => expect(navigate).toHaveBeenCalledWith('/admin', { replace: true }));
    });

    it('shows the server message for a wrong code and allows going back', async () => {
        login.mockResolvedValue({ status: 'mfa', mfaToken: 'tok' });
        verifyMfa.mockResolvedValue({ status: 'failed', message: 'Invalid code' });
        render(<MemoryRouter><LoginPage /></MemoryRouter>);
        fill('Username', 'admin'); fill('Password', 'correct horse battery');
        fireEvent.click(screen.getByRole('button', { name: /Sign in/ }));
        fireEvent.change(await screen.findByLabelText(/Authentication code/), { target: { value: '000000' } });
        fireEvent.click(screen.getByRole('button', { name: /Verify and sign in/ }));
        expect(await screen.findByRole('alert')).toHaveTextContent('Invalid code');
        fireEvent.click(screen.getByRole('button', { name: 'Back to password' }));
        expect(screen.getByLabelText(/Username/)).toBeInTheDocument();
    });

    it('goes straight to the dashboard when no code is needed', async () => {
        login.mockResolvedValue({ status: 'ok', user: { id: 'u' }, mfaEnrollmentRequired: false });
        render(<MemoryRouter><LoginPage /></MemoryRouter>);
        fill('Username', 'editor'); fill('Password', 'correct horse battery');
        fireEvent.click(screen.getByRole('button', { name: /Sign in/ }));
        await waitFor(() => expect(navigate).toHaveBeenCalledWith('/admin', { replace: true }));
        expect(verifyMfa).not.toHaveBeenCalled();
    });
});
