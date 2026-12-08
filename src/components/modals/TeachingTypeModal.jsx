import { BookOpen, Users, Sparkles, Award, ChevronRight } from "lucide-react";
import ModalShell from "../common/ModalShell";

const choices = [
  { value: "makeup", label: "Dạy bù", description: "Tính lương theo giờ", icon: BookOpen, color: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300" },
  { value: "substitute", label: "Dạy thay", description: "Mức lương lớp thường", icon: Users, color: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300" },
  { value: "judge", label: "Giám khảo", description: "Mức lương giám khảo", icon: Award, color: "bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-300" },
  { value: "trial", label: "Dạy trải nghiệm", description: "Theo hình thức và số học sinh", icon: Sparkles, color: "bg-orange-50 text-orange-600 dark:bg-orange-950 dark:text-orange-300" },
];

export default function TeachingTypeModal({ onClose, onChoose }) {
  return (
    <ModalShell title="Đặt lịch phát sinh" onClose={onClose}>
      <div className="grid gap-3 sm:grid-cols-2">
        {choices.map(({ value, label, description, icon: Icon, color }) => (
          <button key={value} type="button" onClick={() => onChoose(value)}
            className="group flex h-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-brand-500 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-brand-400 dark:hover:bg-slate-800 sm:flex-col sm:items-stretch">
            <span className="flex shrink-0 items-center justify-between">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}><Icon size={20} aria-hidden="true" /></span>
              <ChevronRight size={18} aria-hidden="true" className="hidden text-slate-400 transition-transform group-hover:translate-x-0.5 sm:block" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-black text-slate-900 dark:text-slate-100">{label}</span>
              <span className="mt-1 block text-sm leading-5 text-slate-500 dark:text-slate-400">{description}</span>
            </span>
            <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-slate-400 sm:hidden" />
          </button>
        ))}
      </div>
    </ModalShell>
  );
}
