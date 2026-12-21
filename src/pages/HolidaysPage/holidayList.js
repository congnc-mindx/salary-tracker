const days = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);

export function groupRanges(items, today) {
  const groups = new Map();
  for (const item of items) {
    const start = item.startDate;
    const end = item.endDate || start;
    const key = start + "/" + end;
    if (!groups.has(key)) {
      const past = end < today;
      const active = !past && start <= today;
      const until = days(today, start);
      const status = past ? "Đã qua" : active ? "Đang nghỉ" :
        until === 1 ? "Ngày mai" : `Còn ${until} ngày`;
      groups.set(key, {key, start, end, past, active, status, duration: days(start,end)+1, rows: []});
    }
    groups.get(key).rows.push(item);
  }
  return [...groups.values()].sort((a,b) => Number(a.past)-Number(b.past) ||
    (a.past ? b.end.localeCompare(a.end) : a.start.localeCompare(b.start)) ||
    a.end.localeCompare(b.end));
}

export function indexImpacts(sessions, skipped, extras) {
  const result = new Map();
  function add(id, row) {
    if (!id) return;
    if (!result.has(id)) result.set(id, []);
    result.get(id).push(row);
  }
  const byKey = new Map(sessions.map(s => [s.key, s]));
  const seen = new Set();
  for (const s of skipped) {
    const key = s.sessionNo == null ? s.courseId + ":" + s.date : s.courseId + "-" + s.sessionNo;
    const next = byKey.get(key);
    const unique = JSON.stringify([s.holidayId,key]);
    if (next?.status === "cancelled" || seen.has(unique)) continue;
    seen.add(unique);
    add(s.holidayId, {...s, action:"postpone", nextDate: next?.date});
  }
  for (const s of sessions) {
    if (s.status === "covered") add(s.holidayId, {...s,action:"covered"});
  }
  for (const e of extras) {
    if (e.status === "leave") add(e.holidayId, {extra:e, date:e.datetime.slice(0,10), startTime:e.datetime.slice(11,16), action:"leave"});
  }
  for (const rows of result.values()) rows.sort((a,b) => (a.date+a.startTime).localeCompare(b.date+b.startTime));
  return result;
}
