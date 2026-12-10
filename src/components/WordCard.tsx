import {Bookmark,Volume2,Eye,EyeOff} from 'lucide-react';
import type {Entry,Mode,Status,WordRecord} from '../types';
import {statusLabels,statuses} from '../utils/model';
export function WordCard({entry,mode,revealed,record,toggle,favorite,mark,speak}:{entry:Entry;mode:Mode;revealed:boolean;record?:WordRecord;toggle:()=>void;favorite:()=>void;mark:(s:Status)=>void;speak:(text:string)=>void}){
 const hiddenEn=mode==='hide-en'&&!revealed,hiddenZh=mode==='hide-zh'&&!revealed;
 return <article className={`word-card status-${record?.status??'new'}`} id={entry.id} data-word-id={entry.id}>
  <div className="card-meta"><span>原图 {String(entry.page).padStart(2,'0')} · 第 {entry.row} 组</span><button className={`icon-button bookmark ${record?.favorite?'saved':''}`} onClick={favorite} aria-label={`${record?.favorite?'取消收藏':'收藏'}第 ${entry.row} 组`} aria-pressed={!!record?.favorite}><Bookmark size={19} fill={record?.favorite?'currentColor':'none'}/></button></div>
  <button className={`word-body ${mode==='all'?'display-only':''}`} onClick={toggle} disabled={mode==='all'} aria-label={mode==='all'?undefined:`${revealed?'盖上':'翻开'}词条 ${entry.page}-${entry.row}`} aria-expanded={mode==='all'||revealed}>
   <span className={`word-en ${hiddenEn?'masked':''}`}><span aria-hidden={hiddenEn||undefined}>{entry.english}</span>{hiddenEn&&<span className="mask-label"><Eye size={16}/> 点击回忆英文</span>}</span>
   <span className={`word-zh ${hiddenZh?'masked':''}`}><span aria-hidden={hiddenZh||undefined}>{entry.chinese}</span>{hiddenZh&&<span className="mask-label"><Eye size={16}/> 点击查看释义</span>}</span>
  </button>
  <div className="card-actions"><button className="sound-button" disabled={hiddenEn} onClick={()=>speak(entry.english)} aria-label="朗读英文" title={hiddenEn?'翻开英文后可朗读':'朗读英文'}><Volume2 size={17}/><span>{hiddenEn?'翻开后朗读':'朗读'}</span></button><label className="sr-only" htmlFor={`status-${entry.id}`}>掌握状态 {entry.id}</label><select id={`status-${entry.id}`} value={record?.status??'new'} onChange={e=>mark(e.target.value as Status)} aria-label={`掌握状态 ${entry.id}`}>{statuses.map(s=><option key={s} value={s}>{statusLabels[s]}</option>)}</select>{mode!=='all'&&<span className="flip-hint">{revealed?<Eye size={15}/>:<EyeOff size={15}/>}</span>}</div>
  {entry.note&&(hiddenEn||hiddenZh?<div className="proof-note">翻开后可查看校对与辨析</div>:<details className="proof-note"><summary>校对与辨析</summary><p>{entry.note}</p>{entry.original&&<p>原文：{entry.original.english}<br/>{entry.original.chinese}</p>}</details>)}
 </article>;
}
