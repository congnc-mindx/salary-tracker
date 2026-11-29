export function campusUsageOptions(names, events, month) {
 const counts=new Map(names.map(name=>[name,0]));
 for(const event of events) if((event.date||event.datetime||'').startsWith(month)&&['planned','confirmed'].includes(event.status)&&counts.has(event.campus)&&event.trialMode!=='ONL') counts.set(event.campus,counts.get(event.campus)+1);
 const total=[...counts.values()].reduce((a,b)=>a+b,0);
 return names.map(name=>({value:name,label:name,count:counts.get(name),detail:total?`${Math.round(counts.get(name)/total*100)}%`:'—'})).sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label,'vi'));
}
