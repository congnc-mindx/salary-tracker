import { useState } from 'react';
import { normalizeSearch } from '../../../utils/courseDisplay';
import { TYPES } from './model';
import { recommendedSessions } from './recommendations';
import { money } from '../../../utils/displayFormat';
export default function MatchCandidates({ rows, reference, search, onSearch, selected = [], onSelect, isLinked = () => false }) {
  const [expanded,setExpanded]=useState(false);
  const recommended=recommendedSessions(rows,reference,selected);
  const pool=search.trim() || expanded ? rows : recommended;
  const matches=pool.filter(r=>normalizeSearch(`${r.title || r.rawClass} ${r.date} ${r.time} ${TYPES[r.type]} ${r.note || ''}`).includes(normalizeSearch(search)));
  return <section className="min-w-0 rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
    <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="text-sm font-bold">{expanded || search ? 'Tìm buổi tương ứng' : 'Buổi được gợi ý'}</h4><button type="button" onClick={()=>setExpanded(v=>!v)} className="text-xs font-bold text-brand-500">{expanded ? 'Chỉ xem gợi ý' : 'Tìm buổi khác'}</button></div>
    <input aria-label="Tìm buổi tương ứng" placeholder="Tìm mã lớp hoặc ngày…" value={search} onChange={e=>onSearch(e.target.value)} className="my-3 min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"/>
    <div className="max-h-52 space-y-2 overflow-y-auto overscroll-contain">
      {!matches.length && <p className="py-3 text-sm text-slate-500">Chưa tìm thấy buổi phù hợp. Thử tìm mã lớp hoặc đổi tháng đối chiếu.</p>}
      {matches.map(r=>{const linked=isLinked(r.id) && !selected.includes(r.id);return <label key={r.id} className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 text-sm ${selected.includes(r.id)?'border-brand-500 bg-brand-50 dark:bg-brand-950':'border-slate-200 dark:border-slate-700'} ${linked?'opacity-50':'cursor-pointer hover:border-brand-400'}`}>
        <input className="size-4 shrink-0 accent-blue-600" type="checkbox" disabled={linked} checked={selected.includes(r.id)} onChange={()=>onSelect(r.id)}/>
        <span className="min-w-0 flex-1"><span className="block break-words font-bold">{r.title || r.rawClass || TYPES[r.type]}</span><span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{r.date.split('-').reverse().join('/')} · {r.time} · {TYPES[r.type]}</span>{linked && <span className="block text-xs text-amber-600">Đã ghép với dòng khác</span>}</span>
        <span className="shrink-0 font-bold">{money(r.total)}</span>
      </label>})}
    </div>
  </section>;
}
