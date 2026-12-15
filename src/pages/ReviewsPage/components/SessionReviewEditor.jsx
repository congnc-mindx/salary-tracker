import { confirmAction, notify } from "../../../components/common/feedback";
import Button from "../../../components/common/Button";
import { useSubjectCatalog } from "../SubjectCatalogContext";
import { subjectLabel } from "../subjectCatalog";
import { useState } from "react";
import ModalShell from "../../../components/common/ModalShell";
import {
  buildSessionReview,
  createSessionDraft,
  hasHomework,
} from "../sessionReviewsModel";

export default function SessionReviewEditor({
  title,
  subject,
  sessionNo,
  total = 14,
  saved,
  template,
  isTemplate = false,
  onSave,
  onClose,
}) {
  const catalog = useSubjectCatalog();
  const [value, setValue] = useState(() =>
    createSessionDraft(saved, template, subject, catalog),
  );
  const [baseline, setBaseline] = useState(() =>
    JSON.stringify(createSessionDraft(saved, template, subject, catalog)),
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [pane, setPane] = useState("edit");
  const dirty = JSON.stringify(value) !== baseline;
  const output = buildSessionReview(value, sessionNo, total, catalog);
  function change(key, text) {
    setValue((v) => ({
      ...v,
      [key]: text,
      ...(isTemplate ? {} : { status: "draft" }),
    }));
    setMessage("");
  }
  async function save() {
    if (busy) return;
    if (!value.content.trim()) {
      setMessage("Hãy nhập nội dung buổi học.");
      return;
    }
    setBusy(true);
    const next = { ...value, status: "draft" };
    try {
      if (await onSave(next)) {
        setValue(next);
        setBaseline(JSON.stringify(next));
        notify(isTemplate ? "Đã lưu mẫu." : "Đã lưu nháp.");
        onClose();
      } else setMessage("Chưa lưu được. Nội dung đang nhập vẫn được giữ lại.");
    } catch {
      setMessage("Chưa lưu được. Vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  }
  async function copy() {
    if (busy || !value.content.trim()) return;
    setBusy(true);
    setMessage("");
    let copied = false;
    try {
      await navigator.clipboard.writeText(output);
      copied = true;
      if (!await onSave(value, true)) throw new Error();
      notify("Đã sao chép và hoàn thành nhận xét.");
      onClose();
    } catch {
      setMessage(copied
        ? "Đã sao chép nhưng chưa lưu được. Bấm Sao chép để thử lại."
        : "Không thể sao chép. Hãy kiểm tra quyền truy cập bộ nhớ tạm rồi thử lại.");
    } finally {
      setBusy(false);
    }
  }
  const input =
    "mt-2 block w-full min-w-0 resize-y rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal leading-6 outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100";
  async function reloadTemplate() {
    if (
      !await confirmAction(
        "Lấy lại nội dung và bài tập từ mẫu? Nhận xét học sinh được giữ nguyên.",
      )
    )
      return;
    const fresh = createSessionDraft(null, template, subject, catalog);
    setValue((v) => ({
      ...v,
      content: fresh.content,
      homework: fresh.homework,
      subject,
      status: "draft",
    }));
    notify("Đã lấy mẫu. Lưu nháp để giữ thay đổi.");
  }
  const field = (key, label, rows, maxLength, placeholder) => (
    <label className="block text-sm font-bold">
      {label}
      <textarea
        aria-label={label}
        rows={rows}
        maxLength={maxLength}
        className={input}
        value={value[key]}
        onChange={(e) => change(key, e.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
  return (
    <ModalShell
      wrapActions={!isTemplate}
      wide={!isTemplate}
      title={title}
      busy={busy}
      description={`Buổi ${sessionNo}/${total} · ${subjectLabel(value.subject, catalog) || "Chưa chọn học phần"}`}
      onClose={async () => {
        if (!busy && (!dirty || await confirmAction("Bỏ các thay đổi chưa lưu?")))
          onClose();
      }}
      headerRight={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {!isTemplate && <Button variant="reviewLoad" disabled={busy || !template} onClick={reloadTemplate} title="Lấy nội dung và bài tập từ mẫu">Lấy mẫu</Button>}
            <Button variant="reviewSave" disabled={busy || !value.content.trim()} onClick={() => save()}>
              {busy ? "Đang xử lý…" : isTemplate ? "Lưu mẫu" : "Lưu nháp"}
            </Button>
            {!isTemplate && <Button variant="primary" disabled={busy || !value.content.trim()} onClick={copy} title="Sao chép và hoàn thành nhận xét">Sao chép</Button>}
          </div>
          {!isTemplate && (
            <div
              className="flex rounded-xl bg-slate-200 p-1 lg:hidden dark:bg-slate-800"
              aria-label="Chế độ nhận xét"
            >
              {[
                ["edit", "Soạn"],
                ["preview", "Xem trước"],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={pane === key}
                  onClick={() => setPane(key)}
                  className={
                    "rounded-lg px-3 py-2 text-xs font-bold " +
                    (pane === key ? "bg-white shadow-sm dark:bg-slate-700" : "")
                  }
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      }
      footer={(message || dirty) && (
        <p
          role="status"
          aria-live="polite"
          className="text-sm text-slate-600 dark:text-slate-300"
        >
          {message || (dirty ? "Có thay đổi chưa lưu" : "")}
        </p>
      )}
    >
      <fieldset
        disabled={busy}
        className={
          "min-w-0 pt-1 lg:pt-4 " +
          (!isTemplate ? "lg:grid lg:grid-cols-2 lg:gap-6" : "")
        }
      >
        <div
          className={
            (pane === "preview" && !isTemplate ? "hidden lg:block " : "") +
            "min-w-0 space-y-3 " + (!isTemplate ? "lg:max-h-[55dvh] lg:overflow-y-auto lg:pr-2" : "")
          }
        >
          {!isTemplate && (
            <div className="rounded-2xl border border-brand-200 bg-white p-4 dark:border-brand-900 dark:bg-slate-900">
              {field(
                "comments",
                "Nhận xét học sinh",
                9,
                30000,
                "Bảo đã làm tốt…\n\nThái đã chủ động…",
              )}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Mỗi bạn một đoạn. Sao chép sẽ đánh dấu buổi học đã hoàn thành.
                </p>
              </div>
            </div>
          )}
          <details
            open={isTemplate || (!saved?.content && !template?.content)}
            className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900"
          >
            <summary className="cursor-pointer text-sm font-bold">
              Nội dung buổi học{" "}
              <span className="font-normal text-slate-500">
                · {value.content.trim() ? "Có nội dung" : "Cần bổ sung"}
              </span>
            </summary>
            <div className="mt-3">
              {field(
                "content",
                "Nội dung",
                isTemplate ? 4 : 6,
                12000,
                "Dán nội dung cố định của buổi học…",
              )}
            </div>
          </details>
          {hasHomework(value.subject, catalog) ? (
            <details
              open={isTemplate}
              className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900"
            >
              <summary className="cursor-pointer text-sm font-bold">
                Bài tập về nhà{" "}
                <span className="font-normal text-slate-500">
                  · {value.homework?.trim() ? "Có nội dung" : "Cần bổ sung"}
                </span>
              </summary>
              <div className="mt-3">
                {field("homework", "Bài tập", isTemplate ? 3 : 4, 12000, "Nhập bài tập về nhà…")}
              </div>
            </details>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Học phần Robotics không có bài tập về nhà.
            </p>
          )}
        </div>
        {!isTemplate && (
          <div
            className={
              (pane === "edit" ? "hidden lg:flex " : "flex ") +
              "min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-950"
            }
          >
            <textarea
              readOnly
              aria-label="Nội dung sao chép"
              value={output}
              className="h-[45dvh] min-h-60 w-full flex-1 resize-none border-0 bg-transparent text-sm leading-7 outline-none focus:ring-2 focus:ring-brand-500"
            />
            {!value.comments.trim() && (
              <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">
                Chưa có nhận xét riêng của học sinh.
              </p>
            )}
          </div>
        )}
      </fieldset>
    </ModalShell>
  );
}
