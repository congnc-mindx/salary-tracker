import { extraDaySubtitle } from "../../utils/extra";
import Button from "../common/Button";
import {confirmAction} from "../common/feedback";
import { calendarEventTitle } from "./calendarModel";
import { useState } from "react";

import ModalShell from "../common/ModalShell";

import {
  weekdayLabels,
  getDaysInMonth,
  getMondayIndex,
  formatDateVN,
} from "../../utils/date";

import { money, statusText } from "../../utils/displayFormat";

import { holidayContains, isPersonalHoliday } from "../../utils/holidays";

import {
  getOverviewTone,
  sortOverviewEvents,
} from "../../hooks/useOverviewData";

const markerColors = {5:"bg-violet-500",9:"bg-amber-500",14:"bg-rose-500"};
function marker(item) {
  if (item.kind === "holiday" || ["leave","covered"].includes(item.status)) return "bg-slate-400";
  return item.kind === "class" ? markerColors[item.sessionNo] || "bg-emerald-500" : "bg-blue-500";
}

export default function CalendarBoard({
  selectedMonth,
  sessions = [],
  overview,
  holidays = [],
  onClassHoliday,
  onEditExtra,
  onEditHoliday,
  updateSessionStatus,
  updateExtraStatus,
  detailsOnly = false,
  initialDate = null,
  onCloseDate,
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(initialDate);

  const days = getDaysInMonth(selectedMonth);
  const blankCount = getMondayIndex(days[0]);
  const weekCount = Math.ceil((blankCount + days.length) / 7);

  const eventsByDate = new Map();

  for (const item of overview.events) {
    if (!eventsByDate.has(item.date)) {
      eventsByDate.set(item.date, []);
    }

    eventsByDate.get(item.date).push(item);
  }

  function getDayItems(date) {
    const items = [...(eventsByDate.get(date) || [])];

    const personalHolidays = holidays.filter(
      (holiday) => isPersonalHoliday(holiday) && holidayContains(holiday, date),
    );

    // Hiện ngày nghỉ cá nhân dù hôm đó không có buổi học.
    for (const holiday of personalHolidays) {
      items.push({
        id: `holiday:${holiday.id}:${date}`,
        kind: "holiday",
        date,
        time: "",
        title: "Nghỉ cá nhân",
        description: holiday.note || holiday.title || "Nghỉ cả ngày",
        status: "leave",
        amount: 0,
        holidayId: holiday.id,
        allDay: true,
      });
    }

    return items.sort(sortOverviewEvents);
  }

  const [pickedDay, pickDay] = useState(null);
  const activeDay = days.includes(pickedDay) ? pickedDay : days.includes(overview.today)
    ? overview.today : days.find(date => getDayItems(date).length) || days[0];
  const agenda = detailsOnly ? [] : getDayItems(activeDay);

  function closeDate() { setSelectedId(null); setSelectedDate(null); onCloseDate?.(); }

  function editHoliday(item) {
    const holiday = holidays.find((entry) => entry.id === item.holidayId);

    if (!holiday) return;

    closeDate();
    onEditHoliday(holiday);
  }

  function editExtra(item) {
    closeDate();
    onEditExtra(item.source);
  }

  function bookClassHoliday(item) {
    closeDate();
    onClassHoliday(item.source);
  }

  async function cancelEvent(item) {
    if (
      !await confirmAction(
        `Bạn có chắc muốn hủy ${item.title} ngày ${formatDateVN(
          item.date,
        )} không?\n\nHủy buổi sẽ ẩn lịch và bỏ tiền công, KHÔNG lùi sang tuần sau. Nếu lớp nghỉ, chọn Nghỉ / lùi buổi.`,
      )
    ) {
      return;
    }

    if (item.isExtra) {
      await updateExtraStatus(item.source.id, "cancelled");
    } else if (item.kind === "class") {
      await updateSessionStatus(item.source.key, "cancelled");
    }
  }

  function renderDetails(item) {
    const inactive = ["leave", "covered"].includes(item.status);

    return (
      <article
        key={item.id}
        className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="break-words font-black text-slate-900 dark:text-slate-100">
              {item.title}
            </p>

            <p className="mt-1 break-words text-sm text-slate-500 dark:text-slate-400">
              {item.isExtra ? extraDaySubtitle(item.source) : item.description}
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${getOverviewTone(item)}`}
          >
            {item.allDay
              ? "Cả ngày"
              : item.kind === "holiday"
                ? "Lùi buổi"
                : statusText(item.status)}
          </span>
        </div>

        {item.kind !== "holiday" && (
          <p className="mt-3 font-black text-brand-700 dark:text-brand-300">
            {inactive ? "Không tính lương" : money(item.amount)}
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          {item.kind === "class" && (
            <ActionButton variant="reviewUpdate" onClick={() => bookClassHoliday(item)}>
              Nghỉ / lùi buổi
            </ActionButton>
          )}

          {item.isExtra && (
            <ActionButton onClick={() => editExtra(item)}>Sửa</ActionButton>
          )}

          {item.holidayId && (
            <ActionButton onClick={() => editHoliday(item)}>
              Sửa ngày nghỉ
            </ActionButton>
          )}

          {(item.kind === "class" || item.isExtra) && (
            <ActionButton variant="danger" onClick={() => cancelEvent(item)}>
              Hủy lịch
            </ActionButton>
          )}
        </div>
      </article>
    );
  }

  const visibleSelectedDate = selectedDate;

  const selectedItems = visibleSelectedDate
    ? getDayItems(visibleSelectedDate).filter(item => selectedId == null || item.id === selectedId)
    : [];

  return (
    <div className="space-y-3" style={{ "--calendar-weeks": weekCount }}>
      {!detailsOnly && <>
        {sessions.some(s=>s.status === "cancelled") && <details className="mb-3 rounded-xl border border-amber-500/40 p-3"><summary className="cursor-pointer font-bold text-amber-600">Buổi đã hủy · Khôi phục</summary><div className="mt-3 flex flex-wrap gap-3">{sessions.filter(s=>s.status === "cancelled").map(s=><Button key={s.key} variant="reviewSave" onClick={async()=>{if(await confirmAction(`Khôi phục ${s.courseCode} · buổi ${s.sessionNo} ngày ${formatDateVN(s.date)}?`))await updateSessionStatus(s.key, s.date < new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Ho_Chi_Minh"}) ? "confirmed" : "planned");}}>Khôi phục {s.courseCode} · buổi {s.sessionNo} · {formatDateVN(s.date)}</Button>)}</div></details>}
<section className="space-y-4 md:hidden" aria-label="Lịch tháng trên điện thoại">
  <div className="rounded-3xl border border-slate-200 bg-white px-1 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
    <div className="grid grid-cols-7 gap-y-1 text-center tabular-nums">
      {weekdayLabels.map(label => <span key={label} className="py-1 text-xs font-bold text-slate-500 dark:text-slate-400">{label}</span>)}
      {days.map((date,i) => {
        const items = getDayItems(date);
        const selected = date === activeDay;
        return <button key={date} type="button" style={i===0 ? {gridColumnStart:blankCount+1} : undefined}
          onClick={() => pickDay(date)} aria-pressed={selected} aria-current={date===overview.today?"date":undefined}
          aria-label={`${formatDateVN(date)}, ${items.length} mục`}
          className={`mx-auto flex h-12 w-full max-w-12 flex-col items-center justify-center gap-1 rounded-2xl text-sm font-semibold transition-colors ${selected ? "bg-brand-600 text-white" : date===overview.today ? "ring-1 ring-inset ring-brand-500" : "hover:bg-slate-100 dark:hover:bg-slate-800"}`}>
          {Number(date.slice(-2))}
          <span aria-hidden="true" className="flex h-1.5 gap-0.5">
            {items.slice(0,4).map(item => <span key={item.id} className={`size-1.5 rounded-full ${selected ? "bg-white" : marker(item)}`}/>)}
          </span>
        </button>;
      })}
    </div>
  </div>
  <div className="flex items-center justify-between" aria-live="polite">
    <h2 className="font-bold">{activeDay===overview.today ? "Hôm nay" : weekdayLabels[getMondayIndex(activeDay)]} · {formatDateVN(activeDay)}</h2>
    <span className="text-sm text-slate-500 dark:text-slate-400">{agenda.length} mục</span>
  </div>
  <div className="space-y-2">
    {agenda.map(item => <button key={item.id} type="button" onClick={()=>{setSelectedId(item.id);setSelectedDate(activeDay)}}
      className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left dark:border-slate-800 dark:bg-slate-900">
      <span className={`shrink-0 rounded-xl px-2.5 py-3 text-sm font-bold tabular-nums ${getOverviewTone(item)}`}>{item.time || "Cả ngày"}</span>
      <span className="min-w-0 flex-1 break-words"><strong className="block text-sm">{calendarEventTitle(item)}</strong>
        <span className="text-xs text-slate-500 dark:text-slate-400">{item.kind==="class" ? [item.description,item.source?.campus].filter(Boolean).join(" · ") : item.description || item.title}</span>
      </span>
      <span aria-hidden="true" className="px-1 text-xl text-slate-400">›</span>
    </button>)}
    {!agenda.length && <p className="rounded-2xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">Không có lịch trong ngày này.</p>}
  </div>
</section>
<div className="hidden md:block overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        <div className="w-full">
          <div className="w-full min-w-0">
            <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-700">
              {weekdayLabels.map((label) => (
                <div
                  key={label}
                  className="p-2 text-center text-sm font-black text-slate-600 dark:text-slate-300"
                >
                  {label}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7">
              {Array.from({ length: blankCount }, (_, index) => (
                <div
                  key={`blank-${index}`}
                  className="h-[clamp(100px,calc((100dvh-240px)/var(--calendar-weeks)),144px)] border-b border-r border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-950"
                />
              ))}

              {days.map((date) => {
                const items = getDayItems(date);
                const today = date === overview.today;

                const personalOff = holidays.some(
                  (item) =>
                    isPersonalHoliday(item) && holidayContains(item, date),
                );

                return (
                  <button
                    key={date}
                    type="button"
                    onClick={() => setSelectedDate(date)}
                    aria-label={`${formatDateVN(date)}, ${items.length} mục. Xem lịch trong ngày`}
                    className={
                      "flex h-[clamp(100px,calc((100dvh-240px)/var(--calendar-weeks)),144px)] min-w-0 flex-col overflow-hidden border-b border-r " +
                      "border-slate-100 p-1 text-left transition-colors " +
                      "focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-brand-500 " +
                      "dark:border-slate-800 sm:p-2 " +
                      (personalOff
                        ? "bg-slate-100 dark:bg-slate-800/50 "
                        : today
                          ? "bg-brand-50 dark:bg-brand-950/30 "
                          : "bg-white dark:bg-slate-900 ") +
                      "hover:bg-slate-100 dark:hover:bg-slate-800"
                    }
                  >
                    <span
                      className={
                        "mb-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-sm font-black " +
                        (today
                          ? "bg-brand-600 text-white"
                          : "text-slate-700 dark:text-slate-300")
                      }
                    >
                      {Number(date.slice(-2))}
                    </span>

                    <span className="block w-full space-y-1.5">
                      {items.slice(0, 1).map((item) => (
                        <span
                          key={item.id}
                          title={`${calendarEventTitle(item)} · ${item.time || "Cả ngày"}`}
                          className={`block rounded-xl px-1 py-1 text-[10px] sm:text-xs font-bold ${getOverviewTone(item)}`}
                        >
                          <span className="block truncate">{calendarEventTitle(item)}</span>

                          <span className="mt-0.5 block truncate opacity-80">
                            {item.allDay
                              ? "Cả ngày"
                              : `${item.time}${
                                  item.status === "covered"
                                    ? " · Người khác dạy"
                                    : item.status === "leave"
                                      ? " · Nghỉ"
                                      : ""
                                }`}
                          </span>
                        </span>
                      ))}
                    </span>

                    {items.length > 1 && (
                      <span className="mt-auto truncate w-full pt-1 text-[10px] sm:text-xs font-bold text-brand-700 dark:text-brand-300">
                        +{items.length - 1}<span className="hidden md:inline"> mục · Xem tất cả</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 justify-items-start gap-y-2 px-1 md:flex md:flex-wrap md:items-center md:justify-center md:gap-x-5 text-xs font-semibold text-slate-500 dark:text-slate-400">
        <Legend color="bg-emerald-500" label="Lớp học" />
        <Legend color="bg-violet-500" label="Buổi 5" />
        <Legend color="bg-amber-500" label="Buổi 9" />
        <Legend color="bg-rose-500" label="Buổi 14" />
        <Legend color="bg-slate-400" label="Nghỉ" />
        <Legend color="bg-blue-500" label="Lịch phát sinh" />
      </div>

      </>}

      {visibleSelectedDate && (
        <ModalShell
          title={`Lịch ngày ${formatDateVN(visibleSelectedDate)}`}
          description={selectedId == null ? `${selectedItems.length} mục trong ngày` : undefined}
          onClose={closeDate}
        >
          <div className="space-y-3">
            {selectedItems.map(renderDetails)}

            {!selectedItems.length && (
              <p className="rounded-2xl bg-slate-100 p-5 text-center text-sm text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                Không có lịch trong ngày này.
              </p>
            )}
          </div>
        </ModalShell>
      )}
    </div>
  );
}

function ActionButton({ children, onClick, variant = "reviewLoad" }) {
  return <Button variant={variant} onClick={onClick}>{children}</Button>;
}

function Legend({ color, label }) {
  return (
    <span className="flex items-center gap-2">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      {label}
    </span>
  );
}
