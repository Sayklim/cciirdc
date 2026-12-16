import { useState } from 'react';
import { History } from 'lucide-react';
import { SelectField } from '../ui/Field';
import Button from '../ui/Button';
import Alert from '../ui/Alert';
import VersionHistory from './VersionHistory';
import { useAuth } from '../../context/AuthContext';
import type { ContentStatus } from '../../services/types';
import { STATUS_LABEL, type ContentEntity } from '../../services/workflowService';

interface Props {
    entity: ContentEntity;
    /** Id of the item being edited (undefined while creating a new one). */
    id?: string;
    status?: ContentStatus;
    onStatusChange: (status: ContentStatus) => void;
    onRestored?: () => void;
}

/** Publishing status and version history for an item, shown at the top of each edit form. */
const ContentWorkflowPanel = ({ entity, id, status, onStatusChange, onRestored }: Props) => {
    const { can } = useAuth();
    const [historyOpen, setHistoryOpen] = useState(false);
    const mayPublish = can('content.publish');
    const effective: ContentStatus = status ?? (mayPublish ? 'published' : 'draft');
    const locked = !!id && status === 'published' && !can('content.edit_published');
    const options: ContentStatus[] = mayPublish ? ['draft', 'in_review', 'published'] : ['draft', 'in_review'];

    return (
        <div className="mb-6 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-end gap-4">
                <SelectField label="Publishing status" className="min-w-52 flex-1" value={effective} disabled={locked}
                    onChange={(e) => onStatusChange(e.target.value as ContentStatus)}
                    hint={mayPublish ? 'Only published items appear on the website.' : 'Save as a draft, or send it for review. An administrator publishes it.'}>
                    {options.map((o) => <option key={o} value={o}>{STATUS_LABEL[o]}</option>)}
                    {!options.includes(effective) && <option value={effective}>{STATUS_LABEL[effective]}</option>}
                </SelectField>
                {id && can('content.history') && (
                    <Button variant="secondary" onClick={() => setHistoryOpen(true)}><History className="h-4 w-4" aria-hidden="true" /> Version history</Button>
                )}
            </div>
            {locked && <Alert tone="info">This item is live. Only an administrator can change a published item.</Alert>}
            {id && historyOpen && <VersionHistory entity={entity} id={id} onClose={() => setHistoryOpen(false)} onRestored={onRestored} />}
        </div>
    );
};
export default ContentWorkflowPanel;
