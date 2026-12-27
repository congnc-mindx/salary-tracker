// Apply presentation-only edits to the local version, without replacing auth or payroll files.
import { readFileSync, writeFileSync } from "node:fs";
const edits=new Map();
function update(file,pairs) {
  let s=readFileSync(file,"utf8");
  if(file==="index.html") s=s.replace(/<title>mindx teaching hub<\/title>/i,"<title>Teaching Hub</title>");
  for (const [before,after] of pairs) {
    if(s.includes(after)) continue;
    if(!s.includes(before)) throw Error("Phiên bản khác dự kiến tại "+file+" — không tìm thấy "+before);
    s=s.replaceAll(before,after);
  }
  edits.set(file,s);
}
update("index.html",[
  ["<title>MindX Salary Tracker</title>","<title>Teaching Hub</title>"],
  ["https://static.ybox.vn/2023/3/4/1678940810589-305440088_553437276467825_4636865912788955166_n.jpg","%BASE_URL%teaching-hub.svg"]
]);
update("src/pages/LoginPage/LoginPage.jsx",[
  [">Thu nhập</p>",">Teaching Hub</p>"],
  ["GỌN LỊCH DẠY · RÕ THU NHẬP","KHÔNG GIAN GIẢNG DẠY"],
  ["Theo dõi lịch dạy và quản lý thu nhập","Quản lý lớp, soạn nhận xét và theo dõi thu nhập"],
  ["Tiếp tục theo dõi lịch dạy và thu nhập của bạn.","Mở Teaching Hub để tiếp tục công việc giảng dạy."],
  ["<GraduationCap size={27} />",'<img width="34" height="34" alt="" src={import.meta.env.BASE_URL+"teaching-hub.svg"} />']
]);
const login="src/pages/LoginPage/LoginPage.jsx";
edits.set(login,edits.get(login)
  .replace(/<(span|small|p|strong|div)\b[^>]*>\s*mindx\s*<\/\1>/gi,"")
  .replace(/\bmindx\s+Teaching Hub\b/gi,"Teaching Hub"));
if(!edits.get(login).includes("<GraduationCap")) edits.set(login,edits.get(login).replace(/^[ \t]*GraduationCap,\s*$/m,""));
update("src/components/dashboard/DashboardLayout.jsx",[
  ['import Sidebar from "../layout/Sidebar";','import Sidebar from "../layout/Sidebar";\nimport HubView from "../layout/HubView";\nimport "../layout/hub.css";'],
  ['<div className="min-w-0">{children}</div>','<HubView page={activeTab}>{children}</HubView>'],
  ['actionLabel: "Book lịch"','actionLabel: "Đặt lịch"'],
  ['subtitle: "Theo dõi lịch dạy và thu nhập dự kiến"','subtitle: "Lịch dạy, các mốc cần nhớ và thu nhập trong tháng"']
]);
update("src/components/dashboard/OverviewAgenda.jsx",[
  ['<h3 className="text-lg font-black">{title}</h3>', '<h3 className="hub-agenda-title text-lg font-black">{title}<span aria-label={items.length + " mục"}>{items.length}</span></h3>'],
  ['<div className="space-y-5">','<div className="hub-agenda space-y-5">']
]);
update("src/components/layout/MobileTabs.jsx",[
  ['title="Thêm trang"', 'title="Teaching Hub"']
]);
update("src/pages/ClassesPage/components/CourseCard.jsx",[
  ['<TimeBadge label primary={item.title.replace("-", "\\n")} />','<TimeBadge label primary={item.title.includes("-") ? item.title.split("-")[0] : "Lớp"} />'],
  ["{item.title}\n        </span>",'{item.title.split("-").slice(1).join("-") || item.title}\n        </span>']
]);
for(const [path,source] of edits) if(source!==readFileSync(path,"utf8"))writeFileSync(path,source);
console.log("Teaching Hub · Đã cập nhật giao diện");
