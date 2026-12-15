import Button from "../../../components/common/Button";
import { confirmAction, notify } from "../../../components/common/feedback";
import { useState } from "react";
import ModalShell from "../../../components/common/ModalShell";
import ReviewFields from "./ReviewFields";
import { EMPTY_REVIEW, reviewText } from "../reviewsModel";

const fingerprint = (value = EMPTY_REVIEW) =>
  JSON.stringify([value.learning || "", value.recommendation || ""]);

export default function FinalReviewEditor({
  title,
  initialValue,
  template,
  onSave,
  onClose,
  isTemplate = false,
  field,
}) {
  const [value, setValue] = useState(() => ({
    ...EMPTY_REVIEW,
    ...initialValue,
  }));
  const [baseline, setBaseline] = useState(() => fingerprint(initialValue));
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const dirty = fingerprint(value) !== baseline;
  async function close() {
    if (busy) return;
    if (dirty && !await confirmAction(isTemplate ? "Bỏ các thay đổi chưa lưu?" : "Đóng và bỏ phần chỉnh sửa chưa sao chép?")) return;
    onClose();
  }
  async function save() {
    if (busy) return;
    if (!reviewText(value)) {
      setMessage("Hãy nhập ít nhất một phần nội dung.");
      return;
    }
    setBusy(true);
    try {
      const success = await onSave({
        learning: value.learning.trim(),
        recommendation: value.recommendation.trim(),
      });
      if (success) {
        setBaseline(fingerprint(value));
        notify("Đã lưu mẫu.");
        onClose();
      } else setMessage("Chưa lưu được. Nội dung đang nhập vẫn được giữ lại.");
    } catch {
      setMessage("Chưa lưu được. Vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  }
  async function copy(key) {
    try {
      await navigator.clipboard.writeText(value[key].trim());
      setMessage("");
      setBaseline(previous => {
        const fields = JSON.parse(previous);
        fields[key === "learning" ? 0 : 1] = value[key];
        return JSON.stringify(fields);
      });
      notify("Đã sao chép.");
    } catch {
      setMessage(
        "Trình duyệt chưa cho phép sao chép. Bạn có thể chọn nội dung trong ô để sao chép thủ công.",
      );
    }
  }
  return (
    <ModalShell
      wrapActions={!isTemplate}
      wide={!isTemplate}
      headerRight={
        <div className="flex flex-wrap items-center gap-2">
        {isTemplate && <Button variant="reviewSave" disabled={busy} onClick={save}>Lưu mẫu</Button>}
        {!isTemplate && (
          <fieldset
            disabled={busy}
            className="grid grid-cols-2 gap-2 sm:grid-cols-3"
            aria-label="Thao tác nhận xét"
          >
            <Button
              variant="reviewLoad"
              disabled={!template}
              onClick={async () => {
                if (
                  reviewText(value) &&
                  !await confirmAction(
                    "Thay nội dung đang hiển thị bằng mẫu hiện tại?",
                  )
                )
                  return;
                setValue({ ...EMPTY_REVIEW, ...template });
                notify("Đã lấy mẫu.");
              }}
            >
              Lấy mẫu
            </Button>
            <Button
              variant="reviewUpdate"
              disabled={!value.learning.trim()}
              onClick={() => copy("learning")}
            >
              Chép kiến thức
            </Button>
            <Button
              variant="reviewSave"
              disabled={!value.recommendation.trim()}
              onClick={() => copy("recommendation")}
            >
              Chép đề xuất
            </Button>
          </fieldset>
        )}
        </div>
      }
      busy={busy}
      footer={message ? <p role="status" className="text-sm">{message}</p> : null}
      title={title}
      onClose={close}
    >
      <fieldset disabled={busy} className="min-w-0 space-y-4">
        <ReviewFields compact={isTemplate} field={isTemplate ? field : undefined} value={value} onChange={setValue} />
      </fieldset>
    </ModalShell>
  );
}
