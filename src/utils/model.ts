import type {Vocabulary,LearningState,Status,Entry,Settings} from '../types.ts';
export const STORAGE_KEY='cet6-vocabulary.learning.v1';
export const VOCAB_KEY='cet6-vocabulary.custom.v1';
export const VOCAB_SOURCE_KEY='cet6-vocabulary.library-source.v1';
export function resolveVocabulary(builtin:Vocabulary,customRaw:string|null,source:string|null):Vocabulary {
 return source==='custom'&&customRaw?validateVocabulary(JSON.parse(customRaw)):builtin;
}
export const statuses:Status[]=['new','unknown','fuzzy','mastered'];
export const statusLabels:Record<Status,string>={new:'未学习',unknown:'不认识',fuzzy:'模糊',mastered:'已掌握'};
export const defaults=():LearningState=>({schemaVersion:1,records:{},days:{},tests:[],settings:{mode:'all',theme:'system',goal:20,voice:'en-US',slow:false,view:'learn',topic:'all',filter:'all',search:'',focus:false,lastId:''}});
export const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const safeId=(s:unknown):s is string=>typeof s==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,99}$/.test(s)&&!['__proto__','constructor','prototype'].includes(s);
const text=(v:unknown,max=2000):v is string=>typeof v==='string'&&v.length>0&&v.length<=max;
const validDate=(s:unknown):s is string=>typeof s==='string'&&Number.isFinite(Date.parse(s));
const validDay=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&dayKey(new Date(`${s}T12:00:00`))===s;
export function validateVocabulary(v:unknown):Vocabulary {
 if(!obj(v)||v.schemaVersion!==1||!Array.isArray(v.topics)||!Array.isArray(v.entries)||v.topics.length>100||v.entries.length>10000)throw Error('词库格式不正确或版本不受支持。');
 if(!text(v.title,200)||!text(v.source)||!text(v.notice))throw Error('词库缺少标题、来源或说明。');
 const topicIds=new Set<string>();const topics=v.topics.map(t=>{if(!obj(t)||!safeId(t.id)||!text(t.name,200)||topicIds.has(t.id))throw Error('主题编号重复或格式无效。');topicIds.add(t.id);return {id:t.id,name:t.name};});
 const ids=new Set<string>();const entries=v.entries.map(e=>{
  if(!obj(e)||!safeId(e.id)||ids.has(e.id)||typeof e.topicId!=='string'||!topicIds.has(e.topicId)||!text(e.english)||!text(e.chinese)||!Number.isInteger(e.page)||Number(e.page)<1||Number(e.page)>999||!Number.isInteger(e.row)||Number(e.row)<1)throw Error('词条缺失、编号重复、页码或主题无效。');
  ids.add(e.id);const entry:Entry={id:e.id,topicId:e.topicId,page:Number(e.page),row:Number(e.row),english:e.english,chinese:e.chinese};
  if(e.note!==undefined){if(!text(e.note))throw Error('校对说明格式无效。');entry.note=e.note;}
  if(e.original!==undefined){if(!obj(e.original)||!text(e.original.english)||!text(e.original.chinese))throw Error('原文格式无效。');entry.original={english:e.original.english,chinese:e.original.chinese};}return entry;
 });
 return {schemaVersion:1,title:v.title,source:v.source,notice:v.notice,topics,entries};
}
export function validateState(v:unknown):LearningState {
 if(!obj(v)||v.schemaVersion!==1||!obj(v.records)||!obj(v.days)||!Array.isArray(v.tests)||!obj(v.settings))throw Error('学习备份格式不正确或版本不受支持。');
 const s=defaults();
 for(const [id,r] of Object.entries(v.records)){
  if(!safeId(id)||!obj(r)||!statuses.includes(r.status as Status)||typeof r.favorite!=='boolean'||(r.seenAt!==undefined&&!validDate(r.seenAt))||(r.updatedAt!==undefined&&!validDate(r.updatedAt)))throw Error('学习记录格式无效。');
  s.records[id]={status:r.status as Status,favorite:r.favorite,...(r.seenAt?{seenAt:r.seenAt as string}:{}),...(r.updatedAt?{updatedAt:r.updatedAt as string}:{})};
 }
 for(const [date,d] of Object.entries(v.days)){
  if(!validDay(date)||!obj(d)||!Array.isArray(d.learned)||!Array.isArray(d.tested)||!d.learned.every(safeId)||!d.tested.every(safeId)||!Number.isInteger(d.answers)||Number(d.answers)<0)throw Error('每日记录格式无效。');
  s.days[date]={learned:[...new Set(d.learned as string[])],tested:[...new Set(d.tested as string[])],answers:Number(d.answers)};
 }
 if(v.tests.length>10000)throw Error('测试记录过大。');
 s.tests=v.tests.map(t=>{if(!obj(t)||!safeId(t.id)||!validDate(t.date)||!Array.isArray(t.items)||!['total','mastered','fuzzy','unknown'].every(k=>Number.isInteger(t[k])&&Number(t[k])>=0)||t.total!==Number(t.mastered)+Number(t.fuzzy)+Number(t.unknown)||t.items.length!==t.total)throw Error('测试汇总无效。');
  const items=t.items.map(i=>{if(!obj(i)||!safeId(i.id)||!['mastered','fuzzy','unknown'].includes(String(i.status)))throw Error('测试词条无效。');return {id:i.id,status:i.status as Status};});
  if(new Set(items.map(i=>i.id)).size!==items.length||(['mastered','fuzzy','unknown'] as const).some(k=>items.filter(i=>i.status===k).length!==t[k]))throw Error('测试统计不一致。');
  return {id:t.id,date:t.date,total:Number(t.total),mastered:Number(t.mastered),fuzzy:Number(t.fuzzy),unknown:Number(t.unknown),items};
 });
 const c=v.settings;
 const enums:Record<string,string[]>={mode:['all','hide-zh','hide-en'],theme:['light','dark','system'],voice:['en-US','en-GB'],view:['learn','topics','favorites','quiz','sprint','stats','settings'],filter:['all','unmastered',...statuses]};
 for(const [k,allowed] of Object.entries(enums)){if(c[k]!==undefined){if(!allowed.includes(String(c[k])))throw Error('页面设置无效。');(s.settings as unknown as Record<string,unknown>)[k]=c[k];}}
 if(c.goal!==undefined){if(!Number.isInteger(c.goal)||Number(c.goal)<1||Number(c.goal)>1000)throw Error('每日目标应在 1—1000 之间。');s.settings.goal=Number(c.goal);}
 for(const k of ['slow','focus'] as const){if(c[k]!==undefined){if(typeof c[k]!=='boolean')throw Error('页面开关无效。');s.settings[k]=c[k];}}
 for(const k of ['topic','search','lastId'] as const){if(c[k]!==undefined){if(typeof c[k]!=='string'||c[k].length>200)throw Error('页面筛选无效。');s.settings[k]=c[k];}}
 return s;
}
export function parseBackup(v:unknown):{state:LearningState;vocabulary?:Vocabulary} {
 if(!obj(v)||v.kind!=='cet6-vocabulary-backup'||v.version!==1)throw Error('这不是受支持的 CET-6 学习备份。');
 return {state:validateState(v.state),...(v.vocabulary?{vocabulary:validateVocabulary(v.vocabulary)}:{})};
}
export function touch(s:LearningState,id:string,status?:Status,tested=false):LearningState {
 const next=structuredClone(s),now=new Date().toISOString(),r=next.records[id]??{status:'new',favorite:false};
 next.records[id]={...r,seenAt:r.seenAt??now,updatedAt:now,...(status?{status}:{})};
 const d=next.days[dayKey()]??{learned:[],tested:[],answers:0};
 if(!d.learned.includes(id))d.learned.push(id);if(tested){if(!d.tested.includes(id))d.tested.push(id);d.answers++;}next.days[dayKey()]=d;return next;
}
export function filterEntries(entries:Entry[],s:LearningState,opts:{topic?:string;filter?:string;search?:string;favorites?:boolean}={}) {
 const query=(opts.search??'').trim().toLocaleLowerCase();
 return entries.filter(e=>{const r=s.records[e.id];return (!opts.topic||opts.topic==='all'||e.topicId===opts.topic)&&(!opts.favorites||r?.favorite)&&(!query||`${e.english} ${e.chinese} ${e.original?.english??''} ${e.original?.chinese??''}`.toLocaleLowerCase().includes(query))&&(!opts.filter||opts.filter==='all'||(opts.filter==='unmastered'?(r?.status??'new')!=='mastered':(r?.status??'new')===opts.filter));});
}
export function shuffled<T>(items:T[],random= Math.random):T[]{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function streak(s:LearningState,now=new Date()){let n=0;const d=new Date(now);if(!s.days[dayKey(d)]?.learned.length)d.setDate(d.getDate()-1);while(s.days[dayKey(d)]?.learned.length){n++;d.setDate(d.getDate()-1);}return n;}
export function stats(entries:Entry[],s:LearningState){const counts={new:0,unknown:0,fuzzy:0,mastered:0,learned:0,favorites:0};entries.forEach(e=>{const r=s.records[e.id];counts[r?.status??'new']++;if(r?.seenAt||r?.status&&r.status!=='new')counts.learned++;if(r?.favorite)counts.favorites++;});return counts;}
export function mergeSettings(s:LearningState,patch:Partial<Settings>){return {...s,settings:{...s.settings,...patch}};}
