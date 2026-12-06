export function getPayrollMonth(item) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(item.payrollMonth || '')
    ? item.payrollMonth : String(item.datetime || item.date || '').slice(0,7);
}
