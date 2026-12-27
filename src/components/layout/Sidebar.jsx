import { navigationItems } from "../../config/navigation";

const groups = [
  ["Giảng dạy", ["overview","calendar","classes","makeup","holidays","reviews"]],
  ["Thu nhập", ["salary","reconcile"]],
  ["Hệ thống", ["settings"]],
];
export default function Sidebar({activeTab,setActiveTab}) {
  return (
    <aside className="hub-side hidden xl:block">
      <div className="hub-brand"><img src={import.meta.env.BASE_URL+"teaching-hub.svg"} width="42" height="42" alt=""/>
        <strong>Teaching Hub</strong>
      </div>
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
  );
}
