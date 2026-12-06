export function getPayrollMonth(item) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(item.payrollMonth || '')
    ? item.payrollMonth : String(item.datetime || item.date || '').slice(0,7);
}

export function payrollDeferralLabel(item) {
  const source = String(item.datetime || item.date || '').slice(0, 7);
  const target = getPayrollMonth(item);
  if (!source || source === target) return '';
  const crossYear = source.slice(0, 4) !== target.slice(0, 4);
  const label = month => `T${Number(month.slice(5, 7))}${crossYear ? '/' + month.slice(0, 4) : ''}`;
  return `${label(source)} lùi ${label(target)}`;
}
