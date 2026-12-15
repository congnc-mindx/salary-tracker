export default function SectionTabs({value, onChange, options, label}) {
  return <nav aria-label={label} className="mx-tabs grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-slate-100 p-2 dark:border-slate-800 dark:bg-slate-900 sm:flex">
    {options.map(option => <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)}
      className={`min-w-0 flex-1 rounded-xl px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${value === option.value ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800'}`}>
      <span className="block text-sm font-bold">{option.label}</span>
      {option.description && <span className={`mt-1 block text-xs leading-relaxed ${value === option.value ? 'text-white/90' : 'text-slate-500 dark:text-slate-400'}`}>{option.description}</span>}
    </button>)}
  </nav>;
}
