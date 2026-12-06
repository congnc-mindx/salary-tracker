// Presentation only: exports and financial calculations keep using utils/format.
import { money as formatMoney } from './format';
export { statusText } from './format';
let hidden = false;
try { hidden = sessionStorage.getItem('mindx:hide-money') === 'true'; } catch {}
const listeners = new Set();
export const subscribeMoneyVisibility = listener => { listeners.add(listener); return () => listeners.delete(listener); };
export const getMoneyHidden = () => hidden;
export function toggleMoneyVisibility() {
  hidden = !hidden;
  try { sessionStorage.setItem('mindx:hide-money', String(hidden)); } catch {}
  listeners.forEach(listener => listener());
}
export function money(value) { return hidden ? '••••••' : formatMoney(value); }
