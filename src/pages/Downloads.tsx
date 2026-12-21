import { pickLang } from '../lib/utils';
import { useState, useEffect } from 'react';
import { FileText, ArrowDownToLine } from 'lucide-react';
import { resourceService, type ResourceContent, type ResourceItem } from '../services/resourceService';
import { useTranslation } from 'react-i18next';
import { Link } from '../components/common/LocalizedLink';
import EmptyState from '../components/ui/EmptyState';
import { Skeleton, LoadingRegion } from '../components/ui/Skeleton';
import Table, { type Column } from '../components/ui/Table';
import { TextField } from '../components/ui/Field';
import { cn } from '../lib/utils';

const Downloads = () => {
    const { t, i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';
    const [content, setContent] = useState<ResourceContent | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        resourceService.getResourceContent().then(setContent);
        window.scrollTo(0, 0);
    }, []);

    const isReady = !!content;
    const term = searchTerm.trim().toLowerCase();
    const titleOf = (r: ResourceItem) => (isAmharic && r.titleAm ? r.titleAm : r.title);
    // Search both languages, so a visitor can find a document by either title
    const filtered = (content?.items ?? []).filter(r =>
        !term || r.title.toLowerCase().includes(term) || (r.titleAm ?? '').toLowerCase().includes(term)
    );

    const columns: Column<ResourceItem>[] = [
        {
            key: 'title',
            header: t('pages.downloads.table_identity'),
            render: r => (
                <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                        <FileText className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                        <p className={cn('font-semibold text-slate-900', isAmharic && 'Amharic-font')}>{titleOf(r)}</p>
                        <p className="text-sm text-slate-600">{t('pages.downloads.released')}: {r.date}</p>
                    </div>
                </div>
            ),
        },
        {
            key: 'type',
            header: t('pages.downloads.table_classification'),
            render: r => <span className="inline-block rounded-md bg-emerald-50 px-2.5 py-1 text-sm font-medium text-emerald-800">{r.type}</span>,
        },
        {
            key: 'size',
            header: t('pages.downloads.table_capacity'),
            render: r => <span className="tabular-nums text-slate-700">{r.size}</span>,
        },
        {
            key: 'download',
            header: t('pages.downloads.table_download'),
            align: 'right',
            render: r => (
                <a
                    href={r.url}
                    download
                    aria-label={t('pages.downloads.download_file', { title: titleOf(r) })}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700 text-white transition-colors hover:bg-emerald-800"
                >
                    <ArrowDownToLine className="h-5 w-5" aria-hidden="true" />
                </a>
            ),
        },
    ];

    return (
        <div className="min-h-screen bg-white">
            <section className="bg-emerald-50/60 pb-10 pt-28 lg:pb-14 lg:pt-36">
                <div className="compact-container">
                    <h1 className={cn(
                        'mb-4 font-bold leading-tight text-slate-900',
                        isAmharic ? 'Amharic-font text-3xl md:text-4xl lg:text-5xl' : 'text-4xl md:text-5xl tracking-tight'
                    )}>
                        {isReady ? pickLang(isAmharic, content.header.titleAm, content.header.title) : t('pages.downloads.title')}
                    </h1>
                    <p className={cn('max-w-2xl text-lg leading-relaxed text-slate-700', isAmharic && 'Amharic-font')}>
                        {isReady ? pickLang(isAmharic, content.header.subtitleAm, content.header.subtitle) : t('pages.downloads.desc')}
                    </p>
                </div>
            </section>

            <section className="py-10 lg:py-14">
                <div className="compact-container space-y-5">
                    <TextField
                        label={t('pages.downloads.search_label')}
                        type="search"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder={t('pages.downloads.search_label')}
                        className="max-w-xl"
                    />

                    {isReady ? (
                        <>
                            <p role="status" className="text-sm text-slate-600">
                                {t('pages.downloads.records_found', { count: filtered.length })}
                            </p>
                            <Table
                                caption={t('pages.downloads.title')}
                                columns={columns}
                                rows={filtered}
                                rowKey={r => r.id}
                                empty={<EmptyState icon={<FileText className="h-7 w-7" />} title={t('ui.noResultsTitle')} description={t('ui.noResultsText')} />}
                            />
                        </>
                    ) : (
                        <LoadingRegion label={t('ui.loading')}>
                            <div className="space-y-3">
                                {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
                            </div>
                        </LoadingRegion>
                    )}

                    <p className="pt-4">
                        <Link to="/open-data" className="inline-flex min-h-11 items-center text-sm font-semibold text-emerald-800 underline">
                            {t('openData.title')} (CSV, JSON)
                        </Link>
                    </p>
                </div>
            </section>
        </div>
    );
};

export default Downloads;
