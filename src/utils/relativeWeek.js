// Compare calendar weeks (Monday–Sunday), independent of the device timezone.
export function relativeWeek(date, now = Date.now()) {
  const parts = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(now));
  const value = type => parts.find(p => p.type === type).value;
  const today = `${value('year')}-${value('month')}-${value('day')}`;
  const monday = iso => {
    const d = new Date(`${iso}T00:00:00Z`);
    return d.getTime() - ((d.getUTCDay()+6)%7)*86400000;
  };
  const weeks = Math.round((monday(date)-monday(today))/604800000);
  if (!Number.isFinite(weeks) || weeks < 0) return null;
  return {weeks,label:weeks === 0 ? 'Trong tuần này' : `${weeks} tuần nữa`};
}
