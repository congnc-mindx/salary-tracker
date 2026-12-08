export const SETTINGS_PREVIEW_LIMIT = 3;
export const settingsListClass = "divide-y divide-slate-200 dark:divide-slate-700 md:min-h-60";
export const settingsMoreClass = "inline-flex min-h-10 items-center justify-center rounded-xl px-4 text-sm font-bold text-brand-700 transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-brand-500 dark:text-brand-300 dark:hover:bg-slate-800";

export default function SettingsCard({ title, description, action, children, footer }) {
  return <section className="flex min-w-0 flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900">
    <header className="mb-4">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <h2 className="text-lg font-black leading-6">{title}</h2>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {description && <p className="mt-2 text-sm leading-5 text-slate-500 dark:text-slate-400">{description}</p>}
    </header>
    <div className="min-w-0 flex-1">{children}</div>
    {footer && <footer className="mt-4 flex min-h-10 items-center justify-center border-t border-slate-200 pt-3 dark:border-slate-700">{footer}</footer>}
  </section>;
}
