import {createContext,useContext} from 'react';
import SelectField from './SelectField';
import {campusUsageOptions} from '../../utils/campusUsage';
export const CampusUsageContext=createContext([]);
export default function CampusSelect({campuses=[],date='',value,onChange,disabled=false}) {
 const events=useContext(CampusUsageContext);
 return <SelectField label="Cơ sở" value={disabled?'':value} disabled={disabled} onChange={onChange} placeholder={disabled?'Trực tuyến':'Chọn cơ sở'} options={campusUsageOptions(campuses,events,date.slice(0,7))} optionHint={`Tỉ lệ ca đã đặt · ${date.slice(5,7)}/${date.slice(0,4)}`}/>;
}
