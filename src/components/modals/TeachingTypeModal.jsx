import { BookOpen, Users, Sparkles, Award } from "lucide-react";
import ModalShell from "../common/ModalShell";

const choices = [
  { value: "makeup", label: "Dạy bù", icon: BookOpen, color: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300" },
  { value: "substitute", label: "Dạy thay", icon: Users, color: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300" },
  { value: "judge", label: "Giám khảo", icon: Award, color: "bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-300" },
  { value: "trial", label: "Dạy trải nghiệm", icon: Sparkles, color: "bg-orange-50 text-orange-600 dark:bg-orange-950 dark:text-orange-300" },
];

export default function TeachingTypeModal({ onClose, onChoose }) {
  return (
    <ModalShell title="Đặt lịch phát sinh" onClose={onClose}>
      <div className="grid gap-3 sm:grid-cols-2">
        {choices.map(({ value, label, icon: Icon, color }) => (
          <button key={value} type="button" onClick={() => onChoose(value)}
            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-brand-500 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-brand-400 dark:hover:bg-slate-800">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${color}`}><Icon size={20} aria-hidden="true" /></span>
            <span className="font-black text-slate-900 dark:text-slate-100">{label}</span>
          </button>
        ))}
      </div>
    </ModalShell>
  );
}
