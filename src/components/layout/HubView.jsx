import { useState } from "react";
import { LayoutGrid, List } from "lucide-react";

export default function HubView({page,children}) {
  const [views,setViews]=useState({});
  const switchable=["classes","makeup"].includes(page);
  const view=views[page]||"grid";
  return <div className="hub-view min-w-0" data-screen={page} data-view={view}>
    {switchable && <div className="hub-switch" role="group" aria-label="Kiểu hiển thị">
      {[[LayoutGrid,"grid","Thẻ"],[List,"list","Danh sách"]].map(([Icon,key,label])=>
        <button key={key} type="button" aria-pressed={key===view}
          onClick={()=>setViews(old=>({...old,[page]:key}))}><Icon size={16}/>{label}</button>)}
    </div>}
    {children}
  </div>;
}
