export function notificationPeriod(now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
  }).formatToParts(now).map(p => [p.type, p.value]));
  const hour = Number(parts.hour);
  return `${parts.year}-${parts.month}-${parts.day}:${hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'}`;
}
const seen = new Map();
export function claimNotificationVisit(userId, now = new Date(), storage) {
  if (!storage) { try { storage = globalThis.localStorage; } catch {} }
  const key = `mindx:notification-visit:${userId || 'default'}`;
  const period = notificationPeriod(now);
  if (seen.get(key) === period) return false;
  try { if (storage?.getItem(key) === period) { seen.set(key, period); return false; } } catch {}
  seen.set(key, period);
  try { storage?.setItem(key, period); } catch {}
  return true;
}
