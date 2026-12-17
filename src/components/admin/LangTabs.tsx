import { cn } from '../../lib/utils';

export type LangTab = 'EN' | 'AM';

/** English / Amharic switch for bilingual forms. Buttons report their state with aria-pressed. */
const LangTabs = ({ value, onChange }: { value: LangTab; onChange: (v: LangTab) => void }) => (
    <div role="group" aria-label="Editing language" className="flex rounded-xl border border-slate-200 bg-white p-1">
        {([['EN', 'English'], ['AM', 'Amharic']] as const).map(([code, name]) => (
            <button
                key={code}
                type="button"
                aria-pressed={value === code}
                aria-label={name}
                onClick={() => onChange(code)}
                className={cn('min-h-9 rounded-lg px-4 text-xs font-bold transition-colors',
                    value === code ? 'bg-emerald-700 text-white' : 'text-slate-600 hover:bg-slate-100')}
            >
                {code}
            </button>
        ))}
    </div>
);
export default LangTabs;
