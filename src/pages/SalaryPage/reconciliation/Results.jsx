import { useState } from "react";
import { Search, ChevronRight, CheckCircle2, ArrowDownUp, X, ListFilter, Wallet, Landmark, Clock, Scale, ClipboardList } from "lucide-react";
import { money } from "../../../utils/displayFormat";
import { normalizeSearch } from "../../../utils/courseDisplay";
import { GROUPS, TYPES } from "./model";
import "./desk.css";

const row = i => i.source || i.expected;
const date = r => r.date.split("-").reverse().join("/");
const campus = r => r.campus || r.centre || "";
const unique = values => [...new Set(values.filter(Boolean))].sort();
const status = i => i.decision?.status || i.group;
const statusText = i => ({resolved:"Đã xác minh", ask:"Tạm giữ"}[status(i)] || GROUPS[i.group]);
const sorts = {
  original: ["Thứ tự gốc", null],
  high: ["Chênh lệch lớn nhất", (a,b)=>Math.abs(b.delta)-Math.abs(a.delta)],
  recent: ["Mới nhất", (a,b)=>(row(b).date+row(b).time).localeCompare(row(a).date+row(a).time)],
  stt: ["STT tăng dần", (a,b)=>Number(a.source?.stt ?? Infinity)-Number(b.source?.stt ?? Infinity)]
};
export function Badge({item}) {
  return <span className="rd-tag" data-state={status(item)}>{statusText(item)}</span>;
}
export function Figures({values}) {
  return <div className="rd-figures">{values.map(([label,value],index)=>{
    const Icon=[Landmark,Wallet,Clock,Scale][index];
    return <article key={label}><div><Icon size={17} aria-hidden="true"/>{label}</div><strong>{value}</strong></article>;
  })}</div>;
}
export function Welcome({month}) {
  return <section className="rd-welcome">
    <ClipboardList size={36} aria-hidden="true"/>
    <h2>Chưa có bảng công tháng {month.split("-").reverse().join("/")}</h2>
    <p>Dán bảng lương kèm hàng tiêu đề từ Excel hoặc Google Sheets. Bạn có thể kiểm tra mã lớp và cơ sở trước khi lưu.</p>
    <button type="button" onClick={()=>window.dispatchEvent(new Event("mindx:import-payroll"))}>Dán bảng lương</button>
  </section>;
}
export default function Results({ items, onSelect, busy, complete, matchesFilter, filter, setFilter }) {
  const [site,setSite]=useState("");
  const [kind,setKind]=useState("");
  const [order,setOrder]=useState("original");
  const [compact,setCompact]=useState(false);
  const [search,setSearch]=useState("");
  const sites=unique(items.map(i=>campus(row(i))));
  const kinds=unique(items.map(i=>row(i).type));
  const terms=normalizeSearch(search).trim().split(/\s+/);
  const pool=items.filter(i=>{
    const r=row(i);
    if ((site && campus(r)!==site) || (kind && r.type!==kind)) return false;
    if (!search.trim()) return true;
    const text=normalizeSearch([i.source?.stt, i.source?.rawClass, i.source?.centre, i.expected?.title,
      i.expected?.classKey,r.classKey,campus(r),r.date,date(r),r.time,TYPES[r.type],i.decision?.note,...i.issues].filter(v=>v!=null).join(" "));
    return terms.every(t=>text.includes(t));
  });
  const matches=(i,k)=>k==="ask" ? i.decision?.status==="ask" : matchesFilter(i,k);
  const rows=pool.filter(i=>matches(i,filter));
  if(sorts[order][1]) rows.sort(sorts[order][1]);
  const review=items.filter(i=>matches(i,"review")).length;
  const reset=()=>{setSearch("");setKind("");setSite("");setFilter("all");setOrder("original");};
  return <section className="rd-panel" aria-label="Chi tiết đối soát">
    <div className="rd-progress">
      <b>Tiến độ kiểm tra</b>
      <progress aria-label="Số mục đã khớp hoặc đã xử lý" value={items.length-review} max={items.length||1}/>
      <span>{items.length-review}/{items.length} mục đã khớp hoặc đã xử lý</span>
    </div>
    <div className="rd-tools">
      <label><Search size={17}/><input aria-label="Tìm dòng đối soát" value={search} onChange={e=>setSearch(e.target.value)}
        placeholder="Mã lớp, STT, ngày, ghi chú…"/>
        {search && <button type="button" aria-label="Xóa tìm kiếm" onClick={()=>setSearch("")}><X size={16}/></button>}
      </label>
      <select aria-label="Cơ sở" value={site} onChange={e=>setSite(e.target.value)}><option value="">Mọi cơ sở</option>{sites.map(c=><option key={c}>{c}</option>)}</select>
      <select aria-label="Loại lịch" value={kind} onChange={e=>setKind(e.target.value)}><option value="">Mọi loại lịch</option>{kinds.map(k=><option key={k} value={k}>{TYPES[k]||k}</option>)}</select>
      <label><ArrowDownUp size={16}/><select aria-label="Sắp xếp" value={order} onChange={e=>setOrder(e.target.value)}>{Object.entries(sorts).map(([k,[title]])=><option key={k} value={k}>{title}</option>)}</select></label>
      <button type="button" aria-label="Chế độ thu gọn" title="Thu gọn dòng" aria-pressed={compact} onClick={()=>setCompact(!compact)}><ListFilter size={18}/></button>
    </div>
    <div className="rd-filters" aria-label="Bộ lọc đối soát">
      {["review","missing","extra","different","ambiguous","ask","matched","resolved","all"].filter(k=>complete||k!=="missing").map(k=>
        <button type="button" key={k} aria-pressed={filter===k} onClick={()=>setFilter(k)}>
          {k==="ask"?"Tạm giữ":GROUPS[k]} <b>{pool.filter(i=>matches(i,k)).length}</b>
        </button>)}
    </div>
    <div className="rd-caption"><span role="status">{rows.length} mục · Chênh lệch = Trung tâm − Web</span>
      {(site||kind||search||order!=="original")&&<button type="button" onClick={reset}>Xóa bộ lọc</button>}
    </div>
    {rows.length ? <div className="rd-scroll" data-compact={compact} key={[filter,site,kind,order,search].join("|")}>
      <div className="rd-line rd-head"><span>Lớp / Loại lịch</span><span>Ngày dạy</span><span>Web</span><span>Trung tâm</span><span>Chênh lệch</span><span>Trạng thái</span><span/></div>
      {rows.map(i=>{
        const r=row(i), note=i.decision?.note||i.issues.join(" · ");
        return <button type="button" className="rd-line rd-row" aria-haspopup="dialog" key={i.key} disabled={busy} onClick={()=>onSelect(i.key)} title={note||"Xem chi tiết"}>
          <span><strong>{r.classKey||r.title||campus(r)||"—"}</strong><small>{TYPES[r.type]}{i.source && ' · STT '+i.source.stt}</small></span>
          <span>{date(r)}<small>{r.time}</small></span>
          <span>{i.expected?money(i.expected.total):"Chưa ghép"}</span>
          <span>{i.source?money(i.source.total):"Chưa thấy"}</span>
          <span data-sign={Math.sign(i.delta)}>{i.delta>0?"+":""}{money(i.delta)}</span>
          <span><Badge item={i}/>{!compact&&note&&<small>{note}</small>}</span>
          <ChevronRight size={16}/>
        </button>
      })}
    </div> : <div className="rd-clear"><CheckCircle2 size={26}/><strong>{filter==="review"&&!review?"Không còn mục cần kiểm tra":"Không có mục phù hợp"}</strong><button type="button" onClick={reset}>Xem tất cả</button></div>}
  </section>;
}
