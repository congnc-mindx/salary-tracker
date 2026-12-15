import { X, AlertCircle } from "lucide-react";
export default function SaveFeedback({ error, saving, onDismiss }) {
  return (
    <>
      {error && (
        <div
          role="alert"
          className="mx-toast fixed bottom-4 right-4 left-4 sm:left-auto z-[70] flex sm:w-96 max-w-full items-start justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 shadow-lg dark:border-red-900 dark:bg-red-950 dark:text-red-200"
        >
          <AlertCircle size={20} className="shrink-0"/>
          <p className="min-w-0 flex-1 break-words leading-relaxed">{error}</p>

          <button
            type="button"
            onClick={onDismiss}
            aria-label="Đóng thông báo lỗi"
            className="shrink-0 font-bold"
          >
            <X size={18}/>
          </button>
        </div>
      )}

      {saving && (
        <div
          role="status"
          className="mx-toast fixed inset-x-3 bottom-4 z-[70] mx-auto max-w-md rounded-2xl bg-brand-600 px-5 py-3 text-center text-sm font-semibold text-white shadow-lg"
        >
          Đang lưu lên Firebase… Nếu mạng gián đoạn, hãy chờ kết nối lại.
        </div>
      )}
    </>
  );
}
