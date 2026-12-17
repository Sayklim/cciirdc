import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { openDataService, type Catalog } from '../services/openDataService';
import { usePageMeta } from '../lib/usePageMeta';

// The server returns absolute addresses (for sharing); link to the same-origin path so it also works on staging.
const local = (u: string) => { try { return new URL(u).pathname; } catch { return u; } };

/** Machine-readable lists of the public content (JSON and CSV). */
const OpenData = () => {
    const { t } = useTranslation();
    const [catalog, setCatalog] = useState<Catalog | null>(null);
    const [failed, setFailed] = useState(false);
    usePageMeta(`${t('openData.title')} | CCIIRDC`, t('openData.intro'));

    useEffect(() => {
        let active = true;
        openDataService.catalog().then((c) => { if (!active) return; if (c) setCatalog(c); else setFailed(true); });
        return () => { active = false; };
    }, []);

    return (
        <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
            <h1 className="text-3xl font-bold text-slate-900">{t('openData.title')}</h1>
            <p className="mt-3 text-lg text-slate-700">{t('openData.intro')}</p>

            {failed && <p role="alert" className="mt-6 rounded-xl border border-red-300 bg-red-50 p-4 font-medium text-red-900">{t('openData.error')}</p>}
            {!catalog && !failed && <p role="status" className="mt-6 text-slate-700">{t('search.searching')}</p>}
            {catalog && (
                <>
                    <p className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-800">
                        {catalog.license ? t('openData.licence', { licence: catalog.license }) : t('openData.noLicence')}
                    </p>
                    <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                        <table className="w-full text-left">
                            <caption className="sr-only">{t('openData.title')}</caption>
                            <thead className="bg-slate-50 text-slate-800"><tr>
                                <th scope="col" className="px-4 py-3">{t('openData.dataset')}</th>
                                <th scope="col" className="px-4 py-3">{t('openData.download')}</th>
                            </tr></thead>
                            <tbody className="divide-y divide-slate-100">
                                {catalog.datasets.map((d) => (
                                    <tr key={d.id}>
                                        <th scope="row" className="px-4 py-4 font-semibold text-slate-900">
                                            {d.title}
                                            <span className="block text-sm font-normal text-slate-600">{d.columns.join(', ')}</span>
                                        </th>
                                        <td className="px-4 py-4">
                                            <a href={local(d.csv)} download className="mr-4 inline-flex min-h-11 items-center font-semibold text-emerald-800 underline">CSV</a>
                                            <a href={local(d.json)} className="inline-flex min-h-11 items-center font-semibold text-emerald-800 underline">JSON</a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <p className="mt-4 text-sm text-slate-700">{t('openData.note')}</p>
                </>
            )}
        </section>
    );
};

export default OpenData;
