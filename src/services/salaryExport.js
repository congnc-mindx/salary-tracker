import { getExtraAmount, isPaidStatus } from "./income.js";
import { applyHolidaysToExtras } from "../utils/holidays.js";
import { getPayrollMonth } from "../utils/payrollPeriod.js";

const ROUND = (value) => Math.max(0, Math.round(Number(value) || 0));
const validPeriod = (period) => /^20\d\d-(0[1-9]|1[0-2])$/.test(period);

/** Per-month salary for zWhisFlow. Must equal the Overview cards of the same month:
 * extras count in their payroll month (deferred pay included), and an imported payroll
 * replaces the schedule estimate. Confirmed sessions mean performed work, NOT cash received.
 * payrollReceived tells zWhisFlow whether the month is real pay or still only an estimate.
 * payrollByMonth: { "2026-11": { gross, tax, net } } from usePayrollLedger.
 */
export function buildSalaryExports({ sessions = [], extras = [], holidays = [], settings, payrollByMonth = {} }) {
  const periods = new Map();
  const entry = (period) => {
    if (!validPeriod(period)) return null;
    if (!periods.has(period)) periods.set(period, { period, expectedIncome: 0, confirmedWork: 0, waitingWork: 0, classes: 0, extras: 0 });
    return periods.get(period);
  };
  for (const session of sessions) {
    if (!isPaidStatus(session.status)) continue;
    const row = entry(String(session.date || "").slice(0, 7));
    if (!row) continue;
    const amount = Number(session.amount) || 0;
    row.expectedIncome += amount;
    row.classes += amount;
    if (session.status === "confirmed") row.confirmedWork += amount;
    else row.waitingWork += amount;
  }
  for (const extra of applyHolidaysToExtras(extras, holidays)) {
    if (!isPaidStatus(extra.status)) continue;
    const row = entry(getPayrollMonth(extra));
    if (!row) continue;
    const amount = Number(getExtraAmount(extra, settings)) || 0;
    row.expectedIncome += amount;
    row.extras += amount;
    if (extra.status === "confirmed") row.confirmedWork += amount;
    else row.waitingWork += amount;
  }
  for (const period of Object.keys(payrollByMonth)) entry(period);
  return [...periods.values()].map((row) => {
    const payroll = payrollByMonth[row.period];
    const expectedIncome = ROUND(payroll ? payroll.gross : row.expectedIncome);
    const taxIncome = Math.min(expectedIncome, ROUND(payroll?.tax ?? expectedIncome * 0.1));
    return {
      period: row.period, expectedIncome, taxIncome,
      payrollReceived: Boolean(payroll),
      netIncome: ROUND(payroll?.net ?? expectedIncome - taxIncome),
      confirmedWork: ROUND(row.confirmedWork), waitingWork: ROUND(row.waitingWork),
      classes: ROUND(row.classes), extras: ROUND(row.extras),
    };
  }).sort((a, b) => a.period.localeCompare(b.period));
}
