import { useState } from "react";
import { Save } from "lucide-react";
import ModalShell from "../common/ModalShell";
import Field from "../common/Field";
import DatePicker from "../common/DatePicker";
import { todayISO } from "../../utils/date";
import { validateSalaryRate } from "../../utils/salaryHistory";

export default function SalaryRateModal({ currentRate, initialRate, onClose, onSave }) {
  const [rate, setRate] = useState(String(initialRate?.teacherRatePerSession ?? currentRate));
  const [date, setDate] = useState(initialRate?.effectiveDate ?? todayISO());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setError("");
    try {
      const parsed = Number(rate);
      validateSalaryRate(parsed, date);
      setBusy(true);
      const saved = await onSave(parsed, date);
      if (saved !== true) setError("Chưa lưu được mốc lương. Kiểm tra thông báo lỗi và thử lại.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <ModalShell title={initialRate ? "Sửa mốc lương" : "Cập nhật mức lương"} onClose={onClose} busy={busy}>
      <form onSubmit={submit} noValidate>
        <fieldset disabled={busy} className="space-y-5">
          <Field label="Lương 1 ca/2 tiếng" type="number" value={rate} onChange={setRate} min={0} step={20000} />
          <DatePicker label="Áp dụng từ ngày" value={date} onChange={setDate} />
          <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            Trước ngày áp dụng dùng mức cũ; từ ngày này dùng mức mới.
          </p>
          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-300">{error}</p>}
          <button type="submit" disabled={busy} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 px-4 py-3 font-black text-white transition-colors hover:bg-brand-hover disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500">
            <Save size={18} />{busy ? "Đang lưu…" : initialRate ? "Lưu thay đổi" : "Lưu mức lương"}
          </button>
        </fieldset>
      </form>
    </ModalShell>
  );
}
