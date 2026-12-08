export function validateSalaryRate(rate, date) {
  if (!Number.isSafeInteger(rate) || rate <= 0) throw new Error("Nhập mức lương nguyên đồng lớn hơn 0.");
  const parsed = new Date(`${date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new Error("Chọn ngày áp dụng hợp lệ.");
  }
}

// Called against the latest transaction snapshot, never a stale UI array.
export function changeSalaryHistory(history, { previous, next }) {
  const index = previous ? history.findIndex(item => previous.id ? item.id === previous.id : item.effectiveDate === previous.effectiveDate) : -1;
  if (previous && (index < 0 || history[index].effectiveDate !== previous.effectiveDate || history[index].teacherRatePerSession !== previous.teacherRatePerSession)) {
    throw new Error("Mốc lương đã thay đổi ở nơi khác. Đóng rồi mở lại để cập nhật.");
  }
  if (next) {
    validateSalaryRate(next.teacherRatePerSession, next.effectiveDate);
    if (history.some((item, i) => i !== index && item.effectiveDate === next.effectiveDate)) {
      throw new Error("Ngày này đã có mốc lương. Hãy sửa mốc hiện có hoặc chọn ngày khác.");
    }
  } else if (!previous || history.length <= 1) {
    throw new Error("Cần giữ ít nhất một mốc lương. Bạn có thể sửa mức lương này.");
  }
  const result = history.filter((_, i) => i !== index);
  if (next) result.push(previous ? { ...history[index], ...next, id: history[index].id || next.id } : next);
  return result.sort((a, b) => a.effectiveDate.localeCompare(b.effectiveDate));
}
