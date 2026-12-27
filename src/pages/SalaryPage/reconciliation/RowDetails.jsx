import { Badge } from "./Results";
import MonthPicker from "../../../components/common/MonthPicker";
import MatchCandidates from "./MatchCandidates";
import { useState } from "react";
import ModalShell from "../../../components/common/ModalShell";
import Button from "../../../components/common/Button";
import { money } from "../../../utils/displayFormat";
import { TYPES } from "./model";
export default function RowDetails({
  item,
  sourceItems = [],
  onLinkSource,
  busy = false,
  error = "",
  expected,
  links,
  onClose,
  onLink,
  onDecision,
  onEdit,
  onAdd,
  onMatchMonth,
  matchMonth,
  payrollMonth,
}) {
  const explicit = item.source ? links[item.source.id] : undefined;
  const choice = explicit !== undefined ? (Array.isArray(explicit) ? explicit : explicit ? [explicit] : []) : item.expected?.members?.map(e=>e.id) || (item.expected ? [item.expected.id] : []);
  const [search, setSearch] = useState("");
  const [showPicker,setShowPicker] = useState(!item.expected || !item.source);
  const r = item.source || item.expected;
  const year = (payrollMonth || r.date).slice(0,4);
  const minMonth = `${year}-01` < "2023-03" ? "2023-03" : `${year}-01`;
  const maxMonth = `${year}-12`;
  const fields = [
    ["Mã lớp", (x) => x.classKey || x.title || "Trải nghiệm"],
    ["Cơ sở", (x) => x.campus || x.centre],
    ["Ngày / giờ", (x) => `${x.date.split("-").reverse().join("/")} · ${x.time}`],
    ["Loại", (x) => x.type === "trial" && x.trialMode ? `Trải nghiệm ${x.trialMode === "ONL" ? "online" : "offline"}` : TYPES[x.type]],
    ["Thời lượng", (x) => `${x.hours} giờ`],
    ...(["makeup", "trial"].includes(r.type) ? [["Học sinh", (x) => x.students == null ? "Chưa lưu" : `${x.students} HS`]] : []),
    ...(item.issues.some(issue=>issue.includes("Đơn giá")) ? [["Đơn giá", x=>x.price == null ? "—" : money(x.price)]] : []),
    ["Tổng tiền", (x) => money(x.total)],
    ["Trạng thái", (x) => ({confirmed:"Đã xác nhận",planned:"Dự kiến",CHECKED:"Đã kiểm tra"}[x.status] || x.status)],
  ];
  const reasons = {
    "Mã lớp":"Khác mã lớp", "Cơ sở":"Khác cơ sở", "Ngày / giờ":"Khác ngày / giờ",
    "Loại":"Khác loại công việc", "Thời lượng":"Khác thời lượng", "Học sinh":"Khác số học sinh",
    "Tổng tiền":"Khác tổng tiền", "Trạng thái":"Lịch trên web chưa xác nhận", "Đơn giá":"Đơn giá",
  };
  function decide(status) {
    onDecision(status, item.decision?.note || "");
    onClose();
  }
  return (
    <ModalShell
      busy={busy}
      title={<span className="flex flex-wrap items-center gap-3"><span>{r.rawClass || r.title || `${r.campus} · ${TYPES[r.type]}`}</span><Badge item={item}/></span>}
      headerRight={<div className="w-full sm:w-56"><p className="mb-1 text-xs font-bold text-slate-500 dark:text-slate-400">{item.source ? "Tìm lịch đã dạy trong tháng" : "Tìm dòng bảng công trong tháng"}</p><MonthPicker min={minMonth} max={maxMonth} label="Tháng đối chiếu" value={matchMonth} onChange={onMatchMonth} disabled={busy}/></div>}
      description={`${r.date.split("-").reverse().join("/")} · ${r.time}${item.source ? ` · STT ${item.source.stt}` : ""}`}
      wide
      maxWidth="max-w-4xl"
      onClose={onClose}
      footer={
        <fieldset disabled={busy} className="flex flex-wrap justify-end gap-2">
          {!item.expected && item.source && item.source.type !== "class" && onAdd && <Button variant="reviewLoad" onClick={()=>{onClose();onAdd(item.source);}}>Thêm lịch</Button>}
          {item.expected && !item.expected.members && <Button variant="reviewLoad" onClick={()=>{onClose();onEdit(item.expected);}}>Chỉnh sửa</Button>}
          {item.decision && <Button onClick={()=>{onDecision(null, "");onClose();}}>Bỏ đánh dấu</Button>}
          {item.decision && <Button variant="reviewUpdate" onClick={()=>decide(item.decision.status)}>Cập nhật</Button>}
          <Button className="bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200" onClick={() => decide("ask")}>Cần hỏi trung tâm</Button>
          <Button variant="reviewSave" onClick={() => decide("resolved")}>
            Đã xác minh
          </Button>
        </fieldset>
      }
    >
      <fieldset disabled={busy} className="min-w-0 space-y-3">
        {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
        {busy && <p role="status" className="text-xs text-slate-500">Đang lưu lựa chọn…</p>}
        {item.issues.length > 0 && <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200"><p className="font-bold">Cần kiểm tra</p><ul className="mt-1 list-inside list-disc">{item.issues.map(issue=><li key={issue}>{issue}</li>)}</ul></div>}
        <div className="rd-compare">
          <table aria-label="So sánh lịch và bảng công">
            <thead><tr><th>Thông tin</th><th>Lịch trên web</th><th>Bảng trung tâm</th></tr></thead>
            <tbody>{fields.map(([name,fn])=>{
              const web=item.expected && fn(item.expected), centre=item.source && fn(item.source);
              const changed=item.issues.some(issue=>issue.startsWith(reasons[name]) || (name==="Loại" && issue.startsWith("Khác hình thức")));
              return <tr key={name} data-diff={!!changed}>
                <th scope="row">{name}</th>
                <td>{web ?? "—"}</td><td>{centre ?? "—"}</td>
              </tr>
            })}</tbody>
          </table>
          <div><span>Chênh lệch · Trung tâm − Web</span><strong>{item.delta>0?"+":""}{money(item.delta)}</strong></div>
        </div>
        <details className="rd-pick" open={showPicker} onToggle={e=>setShowPicker(e.currentTarget.open)}>
          <summary>{item.expected && item.source ? "Kiểm tra hoặc đổi buổi đã ghép" : "Chọn buổi tương ứng"}</summary>
        <MatchCandidates
          rows={item.source ? expected.filter(e=>e.campus===item.source.campus) : sourceItems.map(i=>i.source).filter(e=>e.campus===item.expected.campus && e.date.startsWith(matchMonth))}
          reference={r} search={search} onSearch={setSearch}
          selected={item.source ? choice : []}
          onSelect={id=>{if(!item.source) return onLinkSource(id); const next=choice.includes(id) ? choice.filter(x=>x!==id) : [...choice,id]; onLink(next.length ? next : "");}}
          isLinked={id=>item.source && Object.entries(links).some(([source,value])=>(Array.isArray(value) ? value.includes(id) : value===id) && source!==item.source.id)}
        />
        </details>
      </fieldset>
    </ModalShell>
  );
}
