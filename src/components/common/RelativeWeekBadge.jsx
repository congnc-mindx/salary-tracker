import useNow from '../../hooks/useNow';
import {relativeDays} from '../../utils/relativeDays';
const tones = [
 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
 'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300',
];
export default function RelativeWeekBadge({date}) {
 const now = useNow();
 const tag = relativeDays(date,now);
 if (!tag) return null;
 return <span className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-bold ${tones[tag.days <= 2 ? 0 : tag.days <= 7 ? 1 : 2]}`}>{tag.label}</span>;
}
