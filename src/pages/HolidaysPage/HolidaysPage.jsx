import { useState } from "react";
import { ChevronRight, GraduationCap, UserRound, Pencil, Trash2 } from "lucide-react";
import ModalShell from "../../components/common/ModalShell";
import EmptyState from "../../components/common/EmptyState";
import Button from "../../components/common/Button";
import { getCourseTitle } from "../../utils/courseDisplay";
import { extraTitle } from "../../utils/extra";
import { filterHolidaysByMonth } from "../../utils/dateRange";
import { formatDateVN, currentMonthISO, todayISO, getMonthLabel } from "../../utils/date";
import { isPersonalHoliday } from "../../utils/holidays";
import { groupRanges, indexImpacts } from "./holidayList";

function rangeText(start, end = start) {
  if (!end || start === end) return formatDateVN(start);
  const first = formatDateVN(start);
  return (start.slice(0,4) === end.slice(0,4) ? first.slice(0,5) : first) + " – " + formatDateVN(end);
}

function impactText(rows) {
  if (!rows.length) return "Không có buổi bị ảnh hưởng";
  if (rows.length === 1 && rows[0].nextDate) return "Học lại " + formatDateVN(rows[0].nextDate);
  const counts = {postpone:0,covered:0,leave:0};
  rows.forEach(row => counts[row.action]++);
  return [counts.postpone && `Lùi ${counts.postpone} buổi`,
    counts.covered && `Dạy thay ${counts.covered} buổi`,
    counts.leave && `Nghỉ ${counts.leave} ca phát sinh`].filter(Boolean).join(" · ");
}

function DateBlock({group}) {
  const {start,end,status,active,past,duration} = group;
  const tone = past ? "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
    : active ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
    : "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300";
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 lg:flex-col lg:items-start lg:justify-center lg:border-r lg:border-b-0 lg:p-5 dark:border-slate-700 dark:bg-slate-800/40">
      <h3 className="text-sm font-extrabold tabular-nums lg:text-base">{rangeText(start,end)}</h3>
      <div className="ml-auto flex items-center gap-2 text-xs font-medium lg:ml-0">
        <span className="text-slate-500 dark:text-slate-400">{duration} ngày</span>
        <span className={`rounded-full px-2.5 py-1 font-bold ${tone}`}>{status}</span>
      </div>
    </div>
  );
}

export default function HolidaysPage({
  selectedMonth = currentMonthISO(), openAdd, holidays = [], courses = [],
  sessions = [], skipped = [], extras = [], onEdit, deleteHoliday,
}) {
  const [filter,setFilter] = useState("all");
  const [selected,setSelected] = useState(null);
  const courseMap = new Map(courses.map(c => [c.id,c]));
  const impacts = indexImpacts(sessions,skipped,extras);
  const items = filterHolidaysByMonth(holidays,selectedMonth).map(item => {
    const personal = isPersonalHoliday(item);
    const course = courseMap.get(item.applyTo);
    const raw = item.note?.trim() || item.title?.trim();
    const note = ["Nghỉ cá nhân","Lớp nghỉ"].includes(raw) ? "" : raw;
    return {item, personal, course, note, rows:impacts.get(item.id) || [],
      title:personal ? note || "Nghỉ cá nhân" : getCourseTitle(course) || "Lớp đã xóa"};
  });
  const current = items.find(r => r.item.id === selected);
  const personalCount = items.filter(r=>r.personal).length;
  const filters = [["all","Tất cả",items.length],["personal","Cá nhân",personalCount],["class","Lớp nghỉ",items.length-personalCount]];
  const visible = items.filter(r => filter === "all" || r.personal === (filter === "personal"));
  const groups = groupRanges(visible.map(r => r.item),todayISO());
  const records = new Map(visible.map(r => [r.item.id,r]));
  const close = () => setSelected(null);

  if (!items.length) return (
    <EmptyState action={openAdd && <Button variant="primary" onClick={openAdd}>Thêm ngày nghỉ</Button>}>
      Chưa có ngày nghỉ trong {getMonthLabel(selectedMonth).toLowerCase()}.
    </EmptyState>
  );

  return (
    <section aria-label="Danh sách ngày nghỉ" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Lọc ngày nghỉ" className="grid w-full grid-cols-3 gap-1 rounded-2xl border border-slate-200 bg-white p-1 sm:w-auto dark:border-slate-800 dark:bg-slate-900">
          {filters.map(([key,label,count]) => (
            <button type="button" key={key} aria-pressed={filter===key} onClick={()=>setFilter(key)}
              className="flex min-h-11 items-center justify-center gap-1 rounded-xl text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 aria-pressed:bg-brand-600 aria-pressed:text-white sm:gap-2 sm:px-4 sm:text-sm dark:text-slate-300 dark:hover:bg-slate-800 dark:aria-pressed:bg-brand-600 aria-pressed:hover:bg-brand-600 dark:aria-pressed:hover:bg-brand-600 dark:aria-pressed:text-white">
              {label}<span className="rounded-lg bg-current/10 px-1.5 py-0.5 text-xs tabular-nums">{count}</span>
            </button>
          ))}
        </div>
        <p role="status" className="text-sm text-slate-500 dark:text-slate-400">
          {groups.length} khoảng nghỉ · {visible.reduce((total,r)=>total+r.rows.length,0)} buổi bị ảnh hưởng
        </p>
      </div>
      {!groups.length && <EmptyState>Không có lịch nghỉ thuộc nhóm này trong tháng.</EmptyState>}
      <div className="space-y-3">
        {groups.map(group => (
          <article key={group.key} className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[16rem_minmax(0,1fr)] dark:border-slate-700 dark:bg-slate-900">
            <DateBlock group={group}/>
            <div className="min-w-0 divide-y divide-slate-200 dark:divide-slate-800">
              {group.rows.map(item => {
                const {personal,title,note,course,rows} = records.get(item.id);
                const Icon = personal ? UserRound : GraduationCap;
                const info = personal ? (note ? "Nghỉ cá nhân" : "") : [course?.campus,note].filter(Boolean).join(" · ");
                return (
                  <button key={item.id} type="button" aria-haspopup="dialog" onClick={()=>setSelected(item.id)}
                    className="group grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-4 text-left transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-500 sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,42%)_auto] sm:px-5 dark:hover:bg-slate-800/70">
                    <span className={`col-start-1 row-start-1 row-span-2 grid size-10 place-items-center rounded-xl sm:row-span-1 ${personal ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300" : "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"}`}>
                      <Icon size={20} aria-label={personal ? "Cá nhân" : "Lớp nghỉ"}/>
                    </span>
                    <span className="col-start-2 row-start-1 min-w-0">
                      <span className="block truncate font-extrabold">{title}</span>
                      {info && <span className="mt-0.5 block truncate text-sm text-slate-500 dark:text-slate-400">{info}</span>}
                    </span>
                    <span className="col-start-2 row-start-2 text-xs font-semibold text-slate-600 sm:col-start-3 sm:row-start-1 sm:text-right sm:text-sm dark:text-slate-300">{impactText(rows)}</span>
                    <ChevronRight aria-hidden="true" size={18} className="col-start-3 row-span-2 row-start-1 text-slate-400 group-hover:text-brand-500 sm:col-start-4 sm:row-span-1"/>
                  </button>
                );
              })}
            </div>
          </article>
        ))}
      </div>
      {current && (
        <ModalShell title={current.title} onClose={close}
          description={[current.personal ? "Nghỉ cá nhân" : current.course?.campus,rangeText(current.item.startDate,current.item.endDate)].filter(v=>v && v!==current.title).join(" · ")}
          footer={<div className="flex justify-end gap-3">
            {deleteHoliday && <button type="button" onClick={async()=>{if(await deleteHoliday(current.item.id)) close();}}
              className="flex min-h-11 items-center gap-2 rounded-xl bg-red-50 px-4 text-sm font-bold text-red-700 dark:bg-red-950 dark:text-red-300"><Trash2 size={16}/>Xóa</button>}
            {onEdit && <button type="button" onClick={()=>{close();onEdit(current.item);}}
              className="flex min-h-11 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-bold text-white"><Pencil size={16}/>Chỉnh sửa</button>}
          </div>}>
          {!current.personal && current.note && <p className="mb-4 whitespace-pre-wrap text-sm">{current.note}</p>}
          <h4 className="font-bold">{current.rows.length ? "Lịch bị ảnh hưởng" : "Không có buổi bị ảnh hưởng"}</h4>
          <ul className="mt-2 divide-y divide-slate-200 dark:divide-slate-700">
            {current.rows.map((r,i) => (
              <li key={i} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div>
                  <p className="font-bold">{r.extra ? extraTitle(r.extra) : getCourseTitle(courseMap.get(r.courseId)) || r.courseCode}{r.sessionNo && ` · Buổi ${r.sessionNo}`}</p>
                  <p className="mt-1 text-slate-500 dark:text-slate-400">{formatDateVN(r.date)} · {r.startTime}</p>
                </div>
                <span className="font-semibold text-brand-700 dark:text-blue-300">{r.action==="leave" ? "Nghỉ ca phát sinh" : r.action==="covered" ? "Có người dạy thay" : r.nextDate ? "Học lại "+formatDateVN(r.nextDate) : "Lùi buổi"}</span>
              </li>
            ))}
          </ul>
        </ModalShell>
      )}
    </section>
  );
}
