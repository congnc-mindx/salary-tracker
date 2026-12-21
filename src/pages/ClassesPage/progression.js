import { addDays, parseDate, toISO } from "../../utils/date.js";
import { getCourseTitle } from "../../utils/courseDisplay.js";
import { getFinalSession, inferCourseSubject, resolveCourseSubject } from "../ReviewsPage/reviewsModel.js";
import { DEFAULT_CATALOG } from "../ReviewsPage/subjectCatalog.js";

// Suggested transitions between subjects can be replaced by the centre's actual code.
const transitions = { SI: "GB", GI: "PTB", JSI: "CSB", PREI: "ARMB" };

export function nextPrefix(course, catalog = DEFAULT_CATALOG) {
  const id = resolveCourseSubject(course, catalog) ||
    inferCourseSubject(course.code?.replace(/\(1:1\)/g, ""), catalog);
  const group = catalog.find(g => g.subjects.some(s => s.id === id));
  if (!group) return "";
  const index = group.subjects.findIndex(s => s.id === id);
  return group.subjects[index+1]?.code || transitions[group.subjects[index].code] || "";
}

export function planNextCourse(course, sessions, holidays, catalog, today) {
  const last = getFinalSession(course, sessions);
  if (!last || Number(last.sessionNo) !== 14) return null;
  const after = days => toISO(addDays(parseDate(last.date), days));
  if (today < after(-7)) return null;
  let startDate = after(14);
  const leaves = holidays.filter(h => h.kind ? h.kind === "personal" : h.applyTo === "all");
  while (leaves.some(h => h.startDate <= startDate && startDate <= (h.endDate || h.startDate))) {
    startDate = toISO(addDays(parseDate(startDate), 7));
  }
  return {source:course, finalDate:last.date, breakDate:after(7), startDate,
    prefix:nextPrefix(course, catalog), startTime:last.startTime || course.startTime};
}

export function checkProgression(plan, values, courses, holidays) {
  const {source,finalDate,prefix} = plan;
  if (courses.some(c => c.previousCourseId === source.id)) return "Lớp này đã có lớp kế tiếp.";
  if (values.startDate <= finalDate) return "Ngày khai giảng phải sau buổi 14.";
  if (holidays.some(h => (h.kind ? h.kind === "personal" : h.applyTo === "all") &&
    h.startDate <= values.startDate && values.startDate <= (h.endDate || h.startDate))) {
    return "Ngày này bạn nghỉ. Hãy chọn ngày khai giảng khác.";
  }
  const code = values.code.replace(/\(\s*1\s*:\s*1\s*\)/g,"").replace(/(?:^|-)C4K-/g,"").trim();
  if (!/[A-Z]\d/.test(code) || code === prefix) return "Hãy nhập mã lớp đầy đủ, gồm cả số lớp mới.";
  const title = getCourseTitle(values);
  if (courses.some(c => getCourseTitle(c) === title)) return "Mã lớp này đã có tại cơ sở đã chọn.";
  return "";
}
