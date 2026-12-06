import SectionTabs from "../../components/common/SectionTabs";
import { useState } from "react";
import StatisticsOverview from "./StatisticsOverview";
export default function SalaryPage(props) {
  const [tab, setTab] = useState("month");
  return (
    <section>
      <div className="mb-5"><SectionTabs label="Chế độ thống kê" value={tab} onChange={setTab} options={[{value:'month',label:'Theo tháng',description:'Thu nhập và các ca trong tháng'},{value:'year',label:'Theo năm',description:'Tổng hợp thu nhập và thuế cả năm'}]}/></div>
      {<StatisticsOverview key={tab + props.selectedMonth} {...props} mode={tab}
        onSelectMonth={(month) => { props.onSelectMonth?.(month); setTab("month"); }} /> }
    </section>
  );
}
