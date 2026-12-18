import { useRef, useState } from "react";
import { CalendarClock, GraduationCap, Save, UserRound, UsersRound } from "lucide-react";

import ModalShell from "../common/ModalShell";
import { mergeCampuses, normalizeCampus } from "../../utils/campuses";
import { getCourseTitle } from "../../utils/courseDisplay";
import SelectField from "../common/SelectField";
import DatePicker from "../common/DatePicker";

import { todayISO, formatDateVN, formatDateTimeVN } from "../../utils/date";

import {
  holidayKey,
  isPersonalHoliday,
  validateHoliday,
  getExtraHoliday,
} from "../../utils/holidays";

import { extraTitle } from "../../utils/extra";
import { generateAllSchedules } from "../../services/income";

const missingCampus = "Chưa có cơ sở";
const campusOf = course => normalizeCampus(course.campus) || missingCampus;
const choices = [
  {value: "postpone", text: "Lùi buổi", icon: CalendarClock},
  {value: "covered", text: "Dạy thay", icon: UsersRound},
];

function Decision({label, value, onChange, batch = false}) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-950/70">
      {choices.map(({value: action, text, icon: Icon}) => (
        <button key={action} type="button" aria-pressed={value === action}
          onClick={() => onChange(action)}
          className={`flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-1 text-xs font-bold transition-colors sm:min-h-10 sm:px-3 sm:text-sm ${value !== action
            ? "text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
            : action === "postpone"
              ? "bg-white text-brand-700 shadow-sm dark:bg-blue-950 dark:text-blue-200"
              : "bg-white text-emerald-700 shadow-sm dark:bg-emerald-950 dark:text-emerald-200"}`}>
          <Icon size={16} aria-hidden="true" />
          {batch ? (action === "covered" ? "Dạy thay tất cả" : "Lùi tất cả") : text}
        </button>
      ))}
    </div>
  );
}

export default function HolidayModal({
  holiday = null,
  initialSession = null,
  courses = [],
  holidays = [],
  overrides = [],
  extras = [],
  settings,
  onClose,
  onSave,
}) {
  const [kind, setKind] = useState(
    holiday
      ? isPersonalHoliday(holiday)
        ? "personal"
        : "class"
      : initialSession
        ? "class"
        : "personal",
  );

  const [courseId, setCourseId] = useState(
    holiday && !isPersonalHoliday(holiday)
      ? holiday.applyTo
      : initialSession?.courseId || "",
  );

  const byId = new Map(courses.map(course => [course.id, course]));
  const [campusFilter, setCampusFilter] = useState("");
  const campus = byId.has(courseId) ? campusOf(byId.get(courseId)) : campusFilter;
  const campuses = mergeCampuses(courses.map(course => course.campus))
    .map(name => ({label: name, value: normalizeCampus(name)}));
  if (courses.some(course => !normalizeCampus(course.campus))) {
    campuses.push({label: missingCampus, value: missingCampus});
  }
  const matching = courses.filter(course => campusOf(course) === campus)
    .sort((a,b) => String(a.code ?? "").localeCompare(String(b.code ?? ""), "vi", {numeric:true}));
  const [startDate, setStartDate] = useState(
    holiday?.startDate || initialSession?.date || todayISO(),
  );

  const [endDate, setEndDate] = useState(
    holiday?.endDate || initialSession?.date || todayISO(),
  );

  const [note, setNote] = useState(holiday?.note ?? holiday?.title ?? "");

  const [decisions, setDecisions] = useState(holiday?.decisions || {});

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const busyRef = useRef(false);

  const draftId = holiday?.id || "__new-holiday__";

  const values = {
    kind,
    applyTo: kind === "personal" ? "all" : courseId,
    startDate,
    endDate,
    note: note.trim(),
    title: note.trim() || (kind === "personal" ? "Nghỉ cá nhân" : "Lớp nghỉ"),
    decisions: kind === "personal" ? decisions : {},
  };

  const validation = validateHoliday(values, courses);

  let previewError = "";
  let affected = [];
  let affectedExtras = [];

  if (!validation) {
    try {
      const draft = { ...values, id: draftId };

      const nextHolidays = [
        ...holidays.filter((item) => item.id !== holiday?.id),
        draft,
      ];

      const result = generateAllSchedules(
        courses,
        nextHolidays,
        overrides,
        settings,
      );

      affected = [
        ...result.sessions
          .filter((item) => item.holidayId === draftId)
          .map((item) => ({
            ...item,
            action: "covered",
          })),

        ...result.skippedHolidays
          .filter((item) => item.holidayId === draftId)
          .map((item) => ({
            ...item,
            action: "postpone",
            nextDate: result.sessions.find(s=>s.courseId===item.courseId && s.sessionNo===item.sessionNo)?.date,
          })),
      ].sort((a, b) =>
        `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`),
      );

      affectedExtras = extras.filter(
        (item) => item.status !== "cancelled" && getExtraHoliday(item, [draft]),
      );
    } catch (err) {
      previewError = err.message;
    }
  }

  function applyAll(action) {
    setDecisions((previous) => {
      const next = { ...previous };

      affected.forEach((item) => {
        next[holidayKey(item.courseId, item.date)] = action;
      });

      return next;
    });
  }

  async function submit() {
    if (busyRef.current) return;

    setError("");

    if (validation || previewError) {
      setError(validation || previewError);
      return;
    }

    busyRef.current = true;
    setSaving(true);

    try {
      const success = await onSave(values, holiday?.id);

      if (success === false) {
        setError(
          "Chưa lưu được ngày nghỉ. Hãy kiểm tra thông báo lỗi phía trên.",
        );
      }
    } catch (err) {
      setError(err.message || "Không lưu được ngày nghỉ.");
    } finally {
      busyRef.current = false;
      setSaving(false);
    }
  }

  const personal = kind === "personal";
  const covered = affected.filter(item => item.action === "covered").length;
  const common = covered === 0 ? "postpone" : covered === affected.length ? "covered" : null;
  const byDate = new Map();
  for (const item of affected) {
    if (!byDate.has(item.date)) byDate.set(item.date, []);
    byDate.get(item.date).push(item);
  }

  return (
    <ModalShell
      title={holiday ? "Chỉnh sửa ngày nghỉ" : "Thêm ngày nghỉ"}
      onClose={onClose}
      busy={saving}
      maxWidth="max-w-2xl"
      footer={<>
        {error && <p role="alert" className="mb-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {personal && affected.length > 0 && (
            <p role="status" className="flex flex-col gap-0.5 text-xs font-semibold sm:flex-row sm:gap-4 sm:text-sm">
              <span className="text-brand-700 dark:text-blue-300">{affected.length-covered} buổi lùi</span>
              <span className="text-emerald-700 dark:text-emerald-300">{covered} buổi dạy thay</span>
            </p>
          )}
          <button type="button" onClick={submit} disabled={saving || Boolean(validation || previewError)}
            className="ml-auto flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-bold text-white transition-colors hover:bg-brand-hover disabled:opacity-50 only:w-full">
            <Save size={17} />{saving ? "Đang lưu…" : holiday ? "Lưu thay đổi" : "Lưu ngày nghỉ"}
          </button>
        </div>
      </>}
    >
      <fieldset disabled={saving} className="min-w-0 space-y-4">
        <div role="group" aria-label="Loại nghỉ" className="grid grid-cols-2 gap-1 rounded-2xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950/60">
          {[
            ["personal","Tôi nghỉ",UserRound],
            ["class","Lớp nghỉ",GraduationCap],
          ].map(([id,title,Icon]) => (
            <button key={id} type="button" aria-pressed={kind===id}
              onClick={() => {setKind(id); setError("");}}
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold text-slate-600 aria-pressed:bg-brand-600 aria-pressed:text-white dark:text-slate-300 dark:aria-pressed:text-white">
              <Icon size={18}/>{title}
            </button>
          ))}
        </div>
        {!personal && (
          <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-2 sm:gap-4">
            <SelectField label="Cơ sở" value={campus} placeholder="Chọn cơ sở"
              options={campuses} disabled={!campuses.length}
              onChange={value => {
                if (value !== campus) {
                  setCampusFilter(value);
                  setCourseId("");
                  setError("");
                }
              }}/>
            <SelectField label="Lớp nghỉ" value={courseId} placeholder="Chọn lớp"
              disabled={!campus || !matching.length}
              onChange={value => {setCourseId(value); setError("");}}
              options={matching.map(course => ({
                value:course.id,
                label:matching.some(other => other.id !== course.id && other.code === course.code)
                  ? [course.code,course.startTime,course.startDate && formatDateVN(course.startDate)].filter(Boolean).join(" · ") : course.code,
              }))}/>
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-[1.2fr_1fr]">
          <DatePicker label="Khoảng ngày nghỉ" range value={startDate} endValue={endDate}
            onChange={(start,end) => {setStartDate(start); setEndDate(end); setError("");}}/>
          <label className="block min-w-0">
            <span className="mb-2 block font-bold text-slate-700 dark:text-slate-200">Ghi chú <span className="text-xs font-normal text-slate-500 dark:text-slate-400">(tuỳ chọn)</span></span>
            <input aria-label="Ghi chú" value={note} onChange={e=>setNote(e.target.value)}
              placeholder="Lý do nghỉ"
              className="min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-3 sm:min-h-[50px] dark:border-slate-700 dark:bg-slate-800"/>
          </label>
        </div>
        {!personal && !courseId ? (
          <p className="rounded-xl bg-slate-100 p-4 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {!courses.length ? "Chưa có lớp học." : campus ? "Chọn lớp để xem buổi học bị ảnh hưởng." : "Chọn cơ sở để xem các lớp tại đó."}
          </p>
        ) : validation || previewError ? (
          <p role="alert" className="text-sm text-amber-700 dark:text-amber-300">{validation || previewError}</p>
        ) : (
          <section className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-700">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-bold">Lịch bị ảnh hưởng</h4>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {affected.length} buổi học{affectedExtras.length > 0 && ` · ${affectedExtras.length} lịch phát sinh`}
              </span>
            </div>
            {personal && affected.length > 1 && (
              <Decision batch label="Áp dụng cho tất cả buổi học" value={common} onChange={applyAll}/>
            )}
            {[...byDate].map(([date, items]) => (
              <div key={date}>
                {startDate !== endDate && <h5 className="mb-2 text-sm font-bold text-slate-500 dark:text-slate-400">{formatDateVN(date)}</h5>}
                <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-3 dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-800/50">
                  {items.map(item => {
                    const key = holidayKey(item.courseId,item.date);
                    const title = getCourseTitle(byId.get(item.courseId)) || item.courseCode;
                    return (
                      <li key={key} className="grid items-center gap-2 py-3 sm:py-2 sm:grid-cols-[minmax(0,1fr)_16rem]">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-2 text-sm font-bold tabular-nums dark:bg-slate-900">{item.startTime}</span>
                          <div className="min-w-0">
                            <p className="text-sm font-bold">{title} <span className="whitespace-nowrap text-xs font-medium text-slate-500 dark:text-slate-400">· Buổi {item.sessionNo}</span></p>
                            {personal && item.nextDate && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Học lại {formatDateVN(item.nextDate)}</p>}
                          </div>
                        </div>
                        {personal ? (
                          <Decision label={`${title} · ${item.startTime} · ${formatDateVN(date)}`} value={item.action}
                            onChange={action => setDecisions(prev => ({...prev,[key]:action}))}/>
                        ) : (
                          <p className="text-sm font-semibold text-brand-700 sm:text-right dark:text-brand-300">
                            {item.nextDate ? `Học lại ${formatDateVN(item.nextDate)}` : "Lùi sang buổi học tiếp theo"}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            {affectedExtras.length > 0 && (
              <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
                <p className="font-bold">Lịch phát sinh</p>
                <p className="mb-2 text-xs">Không tính lương · Không tự dời lịch</p>
                {affectedExtras.map(item => <p key={item.id} className="py-1">{formatDateTimeVN(item.datetime)} · {extraTitle(item)}</p>)}
              </div>
            )}
            {!affected.length && !affectedExtras.length && <p className="text-sm text-slate-500 dark:text-slate-400">Không có lịch trong khoảng ngày đã chọn.</p>}
          </section>
        )}
      </fieldset>
    </ModalShell>
  );
}
