import SettingsCard, { SETTINGS_PREVIEW_LIMIT, settingsListClass, settingsMoreClass } from "./SettingsCard";
import ModalShell from "../../components/common/ModalShell";
import SalaryRateModal from "../../components/modals/SalaryRateModal";
import { Pencil, Trash2 } from "lucide-react";
import SectionTabs from "../../components/common/SectionTabs";
import {confirmAction} from "../../components/common/feedback";
import SubjectSettings from "./SubjectSettings";
import CampusEditor from "./CampusEditor";
import { useState } from "react";
import DataSettings from "./DataSettings";
import { money } from "../../utils/displayFormat";

export default function SettingsPage({
  data,
  openCampus,
  settings,
  currentTeacherRate,
  openSalary,
  cancelledExtraCount = 0,
  onPurgeCancelledExtras,
}) {
  const [tab, setTab] = useState("income");
  const [showAllRates, setShowAllRates] = useState(false);
  const [editingRate, setEditingRate] = useState(null);
  const [deletingRate, setDeletingRate] = useState(false);
  const [rateError, setRateError] = useState("");
  async function removeRate(rate) {
    if (deletingRate || data.saving) return;
    const date = rate.effectiveDate.split("-").reverse().join("/");
    const confirmed = await confirmAction(`Xóa mốc lương ${money(rate.teacherRatePerSession)}/ca từ ${date}?\n\nCác buổi bị ảnh hưởng sẽ tính lại theo những mốc còn lại. Lịch dạy được giữ nguyên.`);
    if (!confirmed) return;
    setDeletingRate(true);
    setRateError("");
    try {
      if (await data.deleteSalaryRate(rate) !== true) setRateError("Chưa xóa được mốc lương. Kiểm tra thông báo lỗi và thử lại.");
    } catch (error) {
      setRateError(error.message);
    } finally {
      setDeletingRate(false);
    }
  }
  const hourlyRate = currentTeacherRate / 2;

  // makeUpRatio hiện được áp dụng vào lương một buổi 2 giờ.
  // 0,375 × 2 = 0,75 = 75% lương một giờ.
  const makeupHourlyPercent = new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits: 2,
  }).format(settings.makeUpRatio * 2 * 100);

  const sortedRates = [...settings.salaryHistory].sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate));
  const renderRates = (items) => <div className="divide-y divide-slate-200 dark:divide-slate-700">{items.map((rate) => (
                  <div key={rate.id || rate.effectiveDate} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 min-h-20 py-3">
                    <div className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-1">
                      <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Từ {rate.effectiveDate.split("-").reverse().join("/")}</p>
                      <p className="whitespace-nowrap font-bold tabular-nums">{money(rate.teacherRatePerSession)}<span className="text-sm font-normal text-slate-500 dark:text-slate-400"> / ca</span></p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" disabled={deletingRate || data.saving} onClick={() => {setRateError(""); setEditingRate(rate);}} aria-label={`Sửa mốc lương ${rate.effectiveDate}`} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand-50 px-3 text-sm font-bold text-brand-700 hover:bg-brand-100 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-brand-500 dark:bg-brand-950 dark:text-brand-300 dark:hover:bg-brand-900"><Pencil size={16} />Sửa</button>
                      <button type="button" disabled={settings.salaryHistory.length <= 1 || deletingRate || data.saving} title={settings.salaryHistory.length <= 1 ? "Cần giữ ít nhất một mốc lương" : "Xóa mốc lương"} onClick={() => removeRate(rate)} aria-label={`Xóa mốc lương ${rate.effectiveDate}`} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-red-50 px-3 text-sm font-bold text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-red-500 dark:bg-red-950 dark:text-red-300 dark:hover:bg-red-900"><Trash2 size={16} />Xóa</button>
                    </div>
                  </div>
                ))}</div>;

  return (
    <section className="space-y-4">
      <div className="mb-5"><SectionTabs label="Nhóm cài đặt" value={tab} onChange={setTab} options={[{value:'income',label:'Thu nhập',description:'Mức lương và cơ sở giảng dạy'},{value:'subjects',label:'Bộ môn',description:'Quản lý bộ môn và học phần'},{value:'data',label:'Dữ liệu',description:'Xuất Excel, sao lưu và khôi phục'}]}/></div>
      {tab === "subjects" && <SubjectSettings settings={settings} onSave={data.saveSubjectGroup}/>}
      {tab === "data" && <DataSettings data={data} />}
      {tab === "income" && (
        <>
          <div className="grid items-stretch gap-4 md:grid-cols-2">
            <SettingsCard title="Mức lương hiện tại">

              <div className="rounded-2xl bg-slate-100 p-4 dark:bg-slate-800">
                <p className="text-2xl font-black tracking-tight text-brand-700 dark:text-brand-400">
                  {money(currentTeacherRate)}
                  <span className="ml-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                    / buổi
                  </span>
                </p>

                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  {money(hourlyRate)}/ giờ · 2 giờ mỗi buổi
                </p>
              </div>

              <button
                type="button"
                onClick={openSalary}
                className="mt-3 min-h-11 rounded-2xl bg-brand-600 px-4 text-sm font-bold text-white transition-colors hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
              >
                Cập nhật mức lương
              </button>
            </SettingsCard>

            <SettingsCard title="Quy tắc tính">

              <dl className="divide-y divide-slate-100 dark:divide-slate-800">
                <SettingRule
                  label="Dạy bù"
                  value={`${makeupHourlyPercent}% lương một giờ dạy`}
                />

                <SettingRule
                  label="Giám khảo"
                  value={`${money(settings.judgeRatePerSession)}/ lịch`}
                />

                <SettingRule
                  label="Trải nghiệm online"
                  value={`${money(
                    settings.trialOnlineRatePerStudent,
                  )} × số học sinh`}
                />

                <SettingRule
                  label="Trải nghiệm offline"
                  value={`${money(settings.trialOfflineBaseRate)} + ${money(
                    settings.trialOfflineBonusPerStudent,
                  )} × số học sinh`}
                />
              </dl>
            </SettingsCard>
          </div>

          <div className="grid items-stretch gap-4 md:grid-cols-2">
          <CampusEditor campuses={data.campuses} onSave={data.editCampus} openAdd={openCampus} />
          <SettingsCard title="Lịch sử mức lương" description="Áp dụng theo ngày dạy của từng buổi."
            footer={sortedRates.length > SETTINGS_PREVIEW_LIMIT ? <button type="button" className={settingsMoreClass} onClick={() => setShowAllRates(true)}>Xem tất cả ({sortedRates.length})</button> : <span className="text-xs text-slate-500">{sortedRates.length} mốc lương</span>}>
            <div className={settingsListClass}>{renderRates(sortedRates.slice(0, SETTINGS_PREVIEW_LIMIT))}</div>
            {rateError && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-300">{rateError}</p>}
          </SettingsCard>
          </div>
        </>
      )}

      {showAllRates && <ModalShell title="Lịch sử mức lương" onClose={() => setShowAllRates(false)}>
        {renderRates(sortedRates)}
        {rateError && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-300">{rateError}</p>}
      </ModalShell>}
      {editingRate && <SalaryRateModal initialRate={editingRate} onClose={() => setEditingRate(null)} onSave={async (rate, date) => {
        const saved = await data.editSalaryRate(editingRate, rate, date);
        if (saved === true) setEditingRate(null);
        return saved;
      }} />}

      {tab === "data" && onPurgeCancelledExtras && cancelledExtraCount > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Dọn dữ liệu cũ
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Có {cancelledExtraCount} lịch đã hủy còn lưu trong dữ liệu.
              </p>
            </div>

            <button
              type="button"
              onClick={async () => {
                const confirmed = await confirmAction(
                  `Xóa vĩnh viễn ${cancelledExtraCount} lịch đã hủy?\n\nThao tác này không thể hoàn tác.`,
                );

                if (confirmed) {
                  onPurgeCancelledExtras();
                }
              }}
              className="shrink-0 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-bold text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-red-950 dark:hover:text-red-300"
            >
              Xóa lịch đã hủy
            </button>
          </div>
        </section>
      )}
    </section>
  );
}

function SettingRule({ label, value }) {
  return (
    <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-5">
      <dt className="shrink-0 text-sm font-semibold text-slate-500 dark:text-slate-400">
        {label}
      </dt>

      <dd className="text-sm font-bold leading-relaxed text-slate-900 sm:text-right dark:text-slate-100">
        {value}
      </dd>
    </div>
  );
}
