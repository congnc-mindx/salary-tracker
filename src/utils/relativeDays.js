// Calendar-day countdown in Vietnam, independent of the browser timezone.
export function relativeDays(date, now = Date.now()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const target = new Date(`${date}T00:00:00Z`);
  if (!Number.isFinite(target.getTime()) || target.toISOString().slice(0,10) !== date) return null;
  const parts = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(now));
  const value = type => parts.find(p => p.type === type).value;
  const today = Date.parse(`${value('year')}-${value('month')}-${value('day')}T00:00:00Z`);
  const days = Math.round((target.getTime() - today) / 86400000);
  if (days < 0) return null;
  return {days, label: days === 0 ? 'Hôm nay' : days === 1 ? 'Ngày mai' : `Còn ${days} ngày`};
}
