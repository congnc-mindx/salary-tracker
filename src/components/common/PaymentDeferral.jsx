import {useState} from 'react';
import MonthPicker from './MonthPicker';
import ModalShell from './ModalShell';
import Button from './Button';
import {notify} from './feedback';
import {getPayrollMonth} from '../../utils/payrollPeriod';
export default function PaymentDeferral({item,onSave}) {
 const [open,setOpen]=useState(false),[month,setMonth]=useState(getPayrollMonth(item)),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function save(){
  if(busy)return;
  setBusy(true);setError('');
  try {
   if(await onSave(item,month)===false)throw new Error('Chưa lưu được. Kiểm tra kết nối rồi thử lại.');
   setOpen(false);notify('Đã chuyển thanh toán sang '+month.split('-').reverse().join('/'));
  }catch(e){setError(e.message || 'Chưa lưu được tháng thanh toán.');}finally{setBusy(false);}
 }
 return <>
 <Button variant="reviewUpdate" onClick={()=>{setMonth(getPayrollMonth(item));setError('');setOpen(true);}}>Lùi TT</Button>
 {open && <ModalShell title="Lùi thanh toán" onClose={()=>{if(!busy)setOpen(false);}}>
 <div className="space-y-4">
 <p className="text-sm text-slate-500 dark:text-slate-400">Chọn tháng nhận tiền cho ca {item.classCode}. Ngày dạy thực tế được giữ nguyên.</p>
 <div><p className="mb-2 text-sm font-bold">Tháng thanh toán</p><MonthPicker disabled={busy} value={month} min={item.datetime.slice(0,7)} onChange={setMonth}/></div>
 {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
 <div className="flex justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-700">
 <Button disabled={busy} onClick={()=>setOpen(false)}>Quay lại</Button>
 <Button variant="reviewSave" disabled={busy || month===getPayrollMonth(item)} onClick={save}>{busy?'Đang lưu…':'Xác nhận tháng'}</Button>
 </div></div></ModalShell>}
 </>;
}
