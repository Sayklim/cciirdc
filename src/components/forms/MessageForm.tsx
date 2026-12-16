import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Send } from 'lucide-react';
import { TextField, TextAreaField, SelectField } from '../ui/Field';
import Button from '../ui/Button';
import Alert from '../ui/Alert';
import { ApiError } from '../../lib/apiConfig';
import { messageService, type MessageKind } from '../../services/messageService';

export interface MessageFormLabels {
    name: string; email: string; subject?: string; message: string; submit: string;
    organization?: string; jobTitle?: string; service?: string;
}

interface MessageFormProps {
    kind: MessageKind;
    labels: MessageFormLabels;
    /** Show organization + job title fields (service inquiries). */
    withOrganization?: boolean;
    /** Show a select of services; the chosen title is added to the subject. */
    serviceOptions?: { value: string; label: string }[];
    withSubject?: boolean;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Accessible, validated form that sends a message to the institution's inbox. */
const MessageForm = ({ kind, labels, withOrganization, serviceOptions, withSubject }: MessageFormProps) => {
    const { t } = useTranslation();
    const [values, setValues] = useState({ name: '', email: '', subject: '', message: '', organization: '', jobTitle: '', service: '', website: '' });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error' | 'limited'>('idle');

    const set = (field: keyof typeof values) => (e: { target: { value: string } }) =>
        setValues((v) => ({ ...v, [field]: e.target.value }));

    const validate = () => {
        const next: Record<string, string> = {};
        if (!values.name.trim()) next.name = t('form.required');
        if (!values.email.trim()) next.email = t('form.required');
        else if (!EMAIL_RE.test(values.email.trim())) next.email = t('form.invalidEmail');
        if (values.message.trim().length < 10) next.message = t('form.messageTooShort');
        return next;
    };

    const onSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const found = validate();
        setErrors(found);
        if (Object.keys(found).length > 0) {
            // Move focus to the first invalid field so keyboard and screen-reader users land on the problem.
            const first = Object.keys(found)[0];
            (e.currentTarget as HTMLFormElement).querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
            return;
        }
        setStatus('sending');
        const service = serviceOptions?.find((o) => o.value === values.service)?.label;
        try {
            await messageService.send({
                kind,
                name: values.name.trim(),
                email: values.email.trim(),
                organization: values.organization.trim() || undefined,
                jobTitle: values.jobTitle.trim() || undefined,
                subject: (service ? `${service}${values.subject ? ' - ' + values.subject : ''}` : values.subject).trim() || undefined,
                message: values.message.trim(),
                website: values.website,
            });
            setStatus('sent');
            setValues({ name: '', email: '', subject: '', message: '', organization: '', jobTitle: '', service: '', website: '' });
        } catch (error) {
            setStatus(error instanceof ApiError && error.status === 429 ? 'limited' : 'error');
        }
    };

    return (
        <form onSubmit={onSubmit} noValidate className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <TextField label={labels.name} required autoComplete="name" data-field="name" value={values.name} onChange={set('name')} error={errors.name} />
                <TextField label={labels.email} required type="email" autoComplete="email" data-field="email" value={values.email} onChange={set('email')} error={errors.email} />
            </div>
            {withOrganization && (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <TextField label={labels.organization ?? ''} autoComplete="organization" value={values.organization} onChange={set('organization')} />
                    <TextField label={labels.jobTitle ?? ''} autoComplete="organization-title" value={values.jobTitle} onChange={set('jobTitle')} />
                </div>
            )}
            {serviceOptions && (
                <SelectField label={labels.service ?? ''} value={values.service} onChange={set('service')}>
                    <option value="">—</option>
                    {serviceOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </SelectField>
            )}
            {withSubject && labels.subject && (
                <TextField label={labels.subject} value={values.subject} onChange={set('subject')} />
            )}
            <TextAreaField label={labels.message} required rows={5} data-field="message" value={values.message} onChange={set('message')} error={errors.message} />

            {/* Honeypot: hidden from people and assistive technology; bots fill it in. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label>Website<input type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} /></label>
            </div>

            {status === 'sent' && <Alert tone="success">{t('form.success')}</Alert>}
            {status === 'error' && <Alert tone="error">{t('form.error')}</Alert>}
            {status === 'limited' && <Alert tone="error">{t('form.rateLimited')}</Alert>}

            <Button type="submit" size="lg" loading={status === 'sending'} className="w-full">
                {status === 'sending' ? t('form.sending') : labels.submit}
                <Send className="h-5 w-5" aria-hidden="true" />
            </Button>
        </form>
    );
};
export default MessageForm;
