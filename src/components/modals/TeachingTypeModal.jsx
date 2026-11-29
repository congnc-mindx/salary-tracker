import ModalShell from "../common/ModalShell";
import { teachingTypes } from "../../utils/extra";

const descriptions = {
  makeup: "Lương theo giờ dạy bù.",
  substitute: "Lương như lớp thường.",
  trial: "Lương theo hình thức và học sinh.",
  judge: "Lương theo mức giám khảo.",
};

export default function TeachingTypeModal({ onClose, onChoose }) {
  return (
    <ModalShell title="Đặt lịch phát sinh" onClose={onClose}>
      <div className="grid gap-3 sm:grid-cols-2">
        {teachingTypes.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => onChoose(item.value)}
            className="rounded-2xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-brand-500 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-brand-400 dark:hover:bg-slate-700"
          >
            <p className="font-black text-slate-900 dark:text-slate-100">
              {item.label}
            </p>

            <p className="mt-2 min-h-10 text-sm text-slate-500 dark:text-slate-400">
              {descriptions[item.value]}
            </p>
          </button>
        ))}
      </div>
    </ModalShell>
  );
}
