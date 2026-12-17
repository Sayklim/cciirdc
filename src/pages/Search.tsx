import { useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search as SearchIcon, FileText, Newspaper, Image as ImageIcon, Wrench } from 'lucide-react';
import { Link } from '../components/common/LocalizedLink';
import { usePageMeta } from '../lib/usePageMeta';
import { cn } from '../lib/utils';
import { searchService, PAGE_SIZE, type SearchResponse, type SearchResult, type SearchType } from '../services/searchService';

const TYPES: SearchType[] = ['news', 'service', 'gallery', 'resource'];
const ICON: Record<SearchType, ReactNode> = {
    news: <Newspaper className="h-4 w-4" aria-hidden="true" />, service: <Wrench className="h-4 w-4" aria-hidden="true" />,
    gallery: <ImageIcon className="h-4 w-4" aria-hidden="true" />, resource: <FileText className="h-4 w-4" aria-hidden="true" />,
};

/** Excerpt with the matching words highlighted, built from ranges (never from HTML, so content cannot inject markup). */
export const Highlighted = ({ text, matches }: { text: string; matches: [number, number][] }) => {
    const parts: ReactNode[] = []; let at = 0;
    matches.forEach(([a, b], i) => {
        if (a < at || b > text.length) return;
        if (a > at) parts.push(text.slice(at, a));
        parts.push(<mark key={i} className="rounded bg-amber-200 px-0.5 text-slate-900">{text.slice(a, b)}</mark>);
        at = b;
    });
    parts.push(text.slice(at));
    return <>{parts}</>;
};

const Search = () => {
    const { t, i18n } = useTranslation();
    const [params, setParams] = useSearchParams();
    const q = (params.get('q') || '').trim();
    const typeParam = params.get('type');
    const type = TYPES.includes(typeParam as SearchType) ? (typeParam as SearchType) : undefined;
    const lang = i18n.language === 'en' ? 'en' : 'am';

    const [draft, setDraft] = useState(q);
    const [data, setData] = useState<SearchResponse | null>(null);
    const [failed, setFailed] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [done, setDone] = useState<string | null>(null); // the "q|type|lang" the shown data belongs to
    const key = `${q}|${type ?? ''}|${lang}`;
    const loading = !!q && done !== key && !failed;

    usePageMeta(`${t('search.title')}${q ? `: ${q}` : ''} | CCIIRDC`);

    useEffect(() => {
        if (q.length < 2) return;
        let active = true;
        searchService.search({ q, lang, type })
            .then((r) => { if (active) { setData(r); setFailed(false); setDone(key); } })
            .catch(() => { if (active) { setFailed(true); setDone(key); } });
        return () => { active = false; };
    }, [q, type, lang, key]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const next = new URLSearchParams();
        if (draft.trim()) next.set('q', draft.trim());
        if (type) next.set('type', type);
        setFailed(false); setData(null); setDone(null);
        setParams(next);
    };
    const setType = (next?: SearchType) => {
        const p = new URLSearchParams(params);
        if (next) p.set('type', next); else p.delete('type');
        setData(null); setDone(null); setParams(p);
    };
    const more = async () => {
        if (!data) return;
        setLoadingMore(true);
        try {
            const r = await searchService.search({ q, lang, type, offset: data.results.length });
            setData({ ...r, results: [...data.results, ...r.results] });
        } catch { setFailed(true); } finally { setLoadingMore(false); }
    };

    const shown = data && done === key ? data : null;
    const typeLabel = (s: SearchType) => t(`search.types.${s}`);

    const Row = ({ r }: { r: SearchResult }) => (
        <li className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4">
            {r.image && <img src={r.image} alt="" loading="lazy" decoding="async" className="hidden h-24 w-32 shrink-0 rounded-xl object-cover sm:block" />}
            <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-800">
                    {ICON[r.type]}<span>{typeLabel(r.type)}</span>
                    {r.category && <span className="text-slate-600">· {r.category}</span>}
                    {r.date && <span className="text-slate-600">· {r.date}</span>}
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-900">
                    <Link to={r.path} className="hover:underline">{r.title}</Link>
                </h2>
                {r.snippet && <p className="mt-1 text-slate-700"><Highlighted text={r.snippet.text} matches={r.snippet.matches} /></p>}
                {r.fileUrl && <a href={r.fileUrl} className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-emerald-800 underline">{t('search.openFile')}</a>}
            </div>
        </li>
    );

    return (
        <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
            <h1 className="text-3xl font-bold text-slate-900">{t('search.title')}</h1>

            <form role="search" onSubmit={submit} className="mt-6 flex gap-3">
                <label htmlFor="site-search" className="sr-only">{t('search.label')}</label>
                <input id="site-search" type="search" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t('search.placeholder')} maxLength={100}
                    className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 placeholder:text-slate-500" />
                <button type="submit" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-emerald-700 px-5 font-semibold text-white hover:bg-emerald-800">
                    <SearchIcon className="h-5 w-5" aria-hidden="true" />{t('search.button')}
                </button>
            </form>

            {q.length >= 2 && (
                <div role="group" aria-label={t('search.filter')} className="mt-4 flex flex-wrap gap-2">
                    {[undefined, ...TYPES].map((tp) => (
                        <button key={tp ?? 'all'} type="button" aria-pressed={type === tp} onClick={() => setType(tp)}
                            className={cn('min-h-11 rounded-full border px-4 text-sm font-semibold', type === tp ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50')}>
                            {tp ? typeLabel(tp) : t('search.types.all')}
                        </button>
                    ))}
                </div>
            )}

            <div aria-live="polite" className="mt-6">
                {q.length > 0 && q.length < 2 && <p className="text-slate-700">{t('search.tooShort')}</p>}
                {loading && <p role="status" className="text-slate-700">{t('search.searching')}</p>}
                {failed && <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 font-medium text-red-900">{t('search.error')}</p>}
                {shown && !failed && (
                    <>
                        <p className="text-sm font-semibold text-slate-700">{t('search.resultsCount', { count: shown.total })}</p>
                        {shown.partial && shown.total > 0 && <p className="mt-1 text-sm text-slate-700">{t('search.partial')}</p>}
                        {shown.total === 0 && (
                            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-6">
                                <p className="font-semibold text-slate-900">{t('search.noResults', { q })}</p>
                                <p className="mt-1 text-slate-700">{t('search.tryAgain')}</p>
                            </div>
                        )}
                    </>
                )}
            </div>

            {shown && shown.results.length > 0 && (
                <>
                    <ol className="mt-4 space-y-4">{shown.results.map((r) => <Row key={`${r.type}-${r.id}`} r={r} />)}</ol>
                    {shown.results.length < shown.total && (
                        <div className="mt-6 text-center">
                            <button type="button" onClick={more} disabled={loadingMore} className="min-h-11 rounded-xl border border-slate-300 bg-white px-6 font-semibold text-slate-900 hover:bg-slate-50 disabled:opacity-60">
                                {loadingMore ? t('search.searching') : t('search.loadMore', { count: Math.min(PAGE_SIZE, shown.total - shown.results.length) })}
                            </button>
                        </div>
                    )}
                </>
            )}
        </section>
    );
};

export default Search;
