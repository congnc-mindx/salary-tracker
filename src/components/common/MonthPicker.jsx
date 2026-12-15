import { useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import FloatingPanel from './FloatingPanel';
import { currentMonthISO, getMonthLabel } from '../../utils/date';

export default function MonthPicker({ value, onChange, onYearChange, label = 'Chọn tháng', disabled = false, min = '2023-03', max = `${new Date().getFullYear() + 1}-12` }) {
  const anchor = useRef(null);
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(Number((value || currentMonthISO()).slice(0, 4)));
  const minYear = Number(min.slice(0, 4)), maxYear = Number(max.slice(0, 4));
  const yearSelected = Boolean(onYearChange && value === String(year));
  function finish() { setOpen(false); anchor.current?.focus(); }
  function choose(month) {
    if (month < min || month > max || disabled || anchor.current?.matches(':disabled')) return;
    onChange(month); finish();
  }
  function chooseYear() {
    if (disabled || anchor.current?.matches(':disabled') || year < minYear || year > maxYear) return;
    onYearChange(year); finish();
  }
  return <div className="min-w-0">
    <button ref={anchor} type="button" disabled={disabled} aria-label={label} aria-expanded={open && !disabled}
      onClick={() => { setYear(Math.min(maxYear, Math.max(minYear, Number((value || currentMonthISO()).slice(0, 4))))); setOpen(!open); }}
      className="flex min-h-11 w-full items-center justify-between gap-3 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold transition hover:border-brand-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-brand-400">
      <span className="mx-month-short hidden">{value?.split("-").reverse().join("/") || label}</span><span className="mx-month-long">{value ? (onYearChange && value.length === 4 ? `Cả năm ${value}` : getMonthLabel(value)) : 'Chọn tháng'}</span><ChevronDown size={16} className="shrink-0 text-slate-400" />
    </button>
    {open && !disabled && <FloatingPanel anchorRef={anchor} onClose={() => setOpen(false)} label={label} preferredWidth={320}>
      <div className="min-w-0">
        <div className="mb-3 flex items-center justify-between gap-2">
          <button type="button" aria-label="Năm trước" disabled={year <= minYear} onClick={() => setYear(y => Math.max(minYear, y - 1))} className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-25 dark:hover:bg-slate-800"><ChevronLeft size={18} /></button>
          {onYearChange ? <button type="button" onClick={chooseYear} aria-label={`Chọn cả năm ${year}`} aria-pressed={yearSelected}
            className={`inline-flex h-10 min-w-24 items-center justify-center rounded-lg border px-5 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500 ${yearSelected ? 'border-brand-600 bg-brand-600 text-white' : 'border-brand-300 bg-brand-50 text-brand-700 hover:bg-brand-100 dark:border-brand-700 dark:bg-brand-950 dark:text-brand-300 dark:hover:bg-brand-900'}`}>
            <span className="text-base font-black">{year}</span>
          </button> : <strong>{year}</strong>}
          <button type="button" aria-label="Năm sau" disabled={year >= maxYear} onClick={() => setYear(y => Math.min(maxYear, y + 1))} className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-25 dark:hover:bg-slate-800"><ChevronRight size={18} /></button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 12 }, (_, i) => {
            const month = `${year}-${String(i + 1).padStart(2, '0')}`;
            return <button type="button" key={month} disabled={month < min || month > max} aria-label={`Tháng ${i + 1}/${year}`} aria-pressed={value === month} onClick={() => choose(month)}
              className={`min-h-11 min-w-0 whitespace-nowrap rounded-lg px-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-25 ${value === month ? 'bg-brand-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>T{i + 1}</button>;
          })}
        </div>
      </div>
    </FloatingPanel>}
  </div>;
}
