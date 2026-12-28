import { getPayrollMonth } from "../../utils/payrollPeriod";
import { SlidersHorizontal, ChevronDown } from "lucide-react";
import { useId, useState } from "react";

import ExtraList from "../../components/ExtraList/ExtraList";
import Field from "../../components/common/Field";
import SelectField from "../../components/common/SelectField";

import { extraTitle, teachingTypes } from "../../utils/extra";

import { mergeCampuses, normalizeCampus } from "../../utils/campuses";

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .trim();
}

export default function MakeupPage({
  extras = [],
  selectedMonth,
  onDeferPayment,
  settings,
  openAdd,
  onEdit,
  updateExtraStatus,
}) {
  const [periodBasis, setPeriodBasis] = useState("teaching");
  const filterId = useId();
  const [expanded, setExpanded] = useState(false);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [campus, setCampus] = useState("");
  const [status, setStatus] = useState("");

  const teaching = extras.filter(
    (item) =>
      (periodBasis === "payroll" ? getPayrollMonth(item) : item.datetime?.slice(0, 7)) === selectedMonth &&
      item.status !== "cancelled" &&
      teachingTypes.some((kind) => kind.value === item.type),
  );

  const campuses = mergeCampuses(
    teaching.map((item) =>
      item.type === "trial" && item.trialMode === "ONL" ? "" : item.campus,
    ),
  );

  const words = normalize(search).split(/\s+/).filter(Boolean);

  const filtered = teaching.filter((item) => {
    const online = item.type === "trial" && item.trialMode === "ONL";

    const text = normalize(
      `${extraTitle(item)} ${item.classCode || ""} ${
        online ? "Online" : item.campus || ""
      } ${item.note || ""}`,
    );

    const matchCampus =
      !campus ||
      (!online && normalizeCampus(item.campus) === normalizeCampus(campus));

    return (
      words.every((word) => text.includes(word)) &&
      (!type || item.type === type || (type === "trial-online" && online) || (type === "trial-offline" && item.type === "trial" && !online)) &&
      (!status || item.status === status) &&
      matchCampus
    );
  });

  const campusOptions = [
    { value: "", label: "Tất cả cơ sở" },

    ...(campus && !campuses.includes(campus)
      ? [
          {
            value: campus,
            label: `${campus} — không có lịch tháng này`,
          },
        ]
      : []),

    ...campuses.map((name) => ({
      value: name,
      label: name,
    })),
  ];

  const hasFilters = search.trim() || type || campus || status;

  const types = [
    { value: "", label: "Tất cả loại lịch" },
    ...teachingTypes,
    { value: "trial-online", label: "Trải nghiệm Online" },
    { value: "trial-offline", label: "Trải nghiệm Offline" },
  ];
  const statuses = [
    { value: "", label: "Tất cả trạng thái" },
    { value: "planned", label: "Dự kiến" },
    { value: "confirmed", label: "Đã dạy" },
    { value: "leave", label: "Nghỉ cá nhân" },
    { value: "covered", label: "Người khác dạy thay" },
  ];
  const count = [type, campus, status].filter(Boolean).length;

  function resetFilters() {
    setSearch("");
    setType("");
    setCampus("");
    setStatus("");
  }

  return (
    <ExtraList
      title="Lịch phát sinh"
      extras={filtered}
      onDeferPayment={onDeferPayment}
      settings={settings}
      openAdd={openAdd}
      onEdit={onEdit}
      updateExtraStatus={updateExtraStatus}
      showHeader={false}
      showType
      emptyMessage={
        hasFilters
          ? "Không tìm thấy lịch phù hợp trong tháng đang chọn."
          : "Chưa có lịch phát sinh trong tháng này."
      }
      filters={
        <div className="phone-filters mb-4 rounded-3xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
          <div role="group" aria-label="Xem lịch theo"
            className="mb-3 flex w-full rounded-xl border border-slate-200 bg-slate-100 p-1 sm:w-fit dark:border-slate-700 dark:bg-slate-950">
            {[["teaching", "Ngày dạy"], ["payroll", "Tháng ghi công"]].map(([key, label]) => (
              <button key={key} type="button" aria-pressed={periodBasis === key}
                onClick={() => setPeriodBasis(key)}
                className={`min-h-11 flex-1 whitespace-nowrap rounded-lg px-2 text-sm font-bold sm:flex-auto sm:px-4 ${periodBasis === key
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"}`}>
                {label}
              </button>
            ))}
          </div>
          <div className="phone-filter-grid grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            <Field
              label="Tìm kiếm"
              value={search}
              onChange={setSearch}
              placeholder="Mã lớp, cơ sở, ghi chú..."
            />

            <button type="button" className="phone-toggle" aria-expanded={expanded} aria-controls={filterId}
              onClick={() => setExpanded(value => !value)}>
              <SlidersHorizontal size={17}/> Bộ lọc {count > 0 && <strong>{count}</strong>}
              <ChevronDown size={15}/>
            </button>
            <div id={filterId} className="phone-fields" data-open={expanded}>
            <SelectField
              label="Loại lịch"
              value={type}
              onChange={setType}
              options={types}
            />

            <SelectField
              label="Cơ sở"
              value={campus}
              onChange={setCampus}
              options={campusOptions}
            />

            <SelectField
              label="Trạng thái"
              value={status}
              onChange={setStatus}
              options={statuses}
            />
            </div>
          </div>
          {!expanded && count > 0 && <div className="phone-tags">
            {[[type, setType, types.find(t => t.value === type)?.label],
              [campus, setCampus, campus],
              [status, setStatus, statuses.find(t => t.value === status)?.label]
            ].map(([key, clear, text], i) => key && <button key={i} type="button" aria-label={"Bỏ lọc " + text}
              onClick={() => clear("")}>{text} <span aria-hidden="true">×</span></button>)}
          </div>}

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p
              role="status"
              className="text-sm text-slate-500 dark:text-slate-400"
            >
              {filtered.length}/{teaching.length} lịch · {selectedMonth?.split("-").reverse().join("/")}
            </p>

            {Boolean(hasFilters) && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        </div>
      }
    />
  );
}
