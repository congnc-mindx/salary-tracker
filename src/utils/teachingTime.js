export function defaultTeachingTime(date) {
  const day = new Date(`${date}T12:00:00`).getDay();
  return day === 0 || day === 6 ? "08:00" : "19:00";
}

export function teachingTimeOptions(code, savedTime = "") {
  const step = /\(\s*1\s*:\s*1\s*\)/i.test(code || "") ? 30 : 60;
  const options = [];
  for (let minutes = 480; minutes <= 1140; minutes += step) {
    const value = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
    options.push({ value, label: value });
  }
  // Preserve an existing booking when opening it for an unrelated edit.
  if (savedTime && !options.some(item => item.value === savedTime)) {
    options.push({ value: savedTime, label: `${savedTime} (giờ đã lưu)` });
    options.sort((a, b) => a.value.localeCompare(b.value));
  }
  return options;
}

export function timeAfterCodeChange(code, time, date) {
  return teachingTimeOptions(code).some(item => item.value === time) ? time : defaultTeachingTime(date);
}
