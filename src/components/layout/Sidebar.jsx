import { useEffect, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { navigationItems } from "../../config/navigation";
import ModalShell from "../common/ModalShell";

const groups = [
  ["Giảng dạy", ["overview","calendar","classes","makeup","holidays","reviews"]],
  ["Thu nhập", ["salary","reconcile"]],
  ["Hệ thống", ["settings"]],
];
const normalize = value => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replaceAll("đ","d");
const shortcuts = {salary:"thu nhập lương",reconcile:"bảng công",reviews:"zalo cuối khóa",makeup:"dạy bù dạy thay giám khảo trải nghiệm"};
export default function Sidebar({activeTab,setActiveTab}) {
  const [open,setOpen]=useState(false);
  const [query,setQuery]=useState("");
  const [index,setIndex]=useState(0);
  useEffect(()=>{if(!open)return;const frame=requestAnimationFrame(()=>document.querySelector(".hub-search input")?.focus());return ()=>cancelAnimationFrame(frame);},[open]);
  function launch(){setQuery("");setIndex(0);setOpen(true);}
  useEffect(()=>{
    function key(e){
      if (!(e.ctrlKey||e.metaKey) || e.key.toLowerCase()!=="k" || e.altKey || e.shiftKey ||
        !window.matchMedia("(min-width:80rem)").matches ||
        document.querySelector('[aria-modal="true"]') || e.target.closest('input,textarea,[contenteditable]')) return;
      e.preventDefault();launch();
    }
    window.addEventListener("keydown",key);
    return ()=>window.removeEventListener("keydown",key);
  },[]);
  const found=navigationItems.filter(i=>normalize(i.label+" "+(shortcuts[i.key]||"")).includes(normalize(query.trim())));
  function select(item){ if(!item)return; setOpen(false);setActiveTab(item.key); }
  function navigate(e){
    if(e.nativeEvent.isComposing)return;
    if(e.key==="Enter"){e.preventDefault();select(found[index]);}
    if(found.length && ["ArrowDown","ArrowUp"].includes(e.key)){
      e.preventDefault();
      const next=(index+(e.key==="ArrowDown"?1:-1)+found.length)%found.length;
      setIndex(next);
      document.getElementById("hub-option-"+next)?.scrollIntoView({block:"nearest"});
    }
  }
  return <>
    <aside className="hub-side hidden xl:block">
      <div className="hub-brand"><img src={import.meta.env.BASE_URL+"teaching-hub.svg"} width="42" height="42" alt=""/>
        <div><strong>Teaching Hub</strong><small>mindX</small></div>
      </div>
      <button type="button" className="hub-find" onClick={launch} aria-haspopup="dialog"><Search size={16}/>Tìm nhanh<kbd>{/Mac/.test(navigator.platform)?"⌘":"Ctrl"} K</kbd></button>
      <nav aria-label="Điều hướng chính">
        {groups.map(([title,keys])=><section key={title}>
          <h2>{title}</h2>
          {keys.map(key=>{
            const item=navigationItems.find(i=>i.key===key);
            if(!item)return null;
            const Icon=item.mobileIcon||item.icon;
            return <button key={key} type="button" aria-current={activeTab===key?"page":undefined}
              onClick={()=>setActiveTab(key)}><Icon size={19}/>{item.label}</button>;
          })}
        </section>)}
      </nav>
    </aside>
    {open && <ModalShell title="Chuyển trang" onClose={()=>setOpen(false)}>
      <div className="hub-search">
        <input role="combobox" aria-label="Tìm trang" aria-expanded="true" aria-controls="hub-options"
          aria-activedescendant={found.length?"hub-option-"+index:undefined}
          placeholder="Tìm lịch, lớp, nhận xét…" value={query} onKeyDown={navigate}
          onChange={e=>{setQuery(e.target.value);setIndex(0);}}/>
        <div role="listbox" aria-label="Trang" id="hub-options">
          {found.map(({key,icon:Icon,label},i)=><button type="button" key={key} role="option" tabIndex={-1} aria-selected={index===i} id={"hub-option-"+i}
            onClick={()=>select(found[i])}><Icon size={18}/>{label}<ArrowRight size={16}/></button>)}
        </div>
        {!found.length && <p role="status">Không tìm thấy trang phù hợp.</p>}
      </div>
    </ModalShell>}
  </>;
}
