import {useEffect,useState,useCallback} from 'react';
import initial from 'virtual:vocabulary';
import {defaults,STORAGE_KEY,VOCAB_KEY,VOCAB_SOURCE_KEY,resolveVocabulary,validateState,validateVocabulary,mergeSettings} from '../utils/model';
import type {LearningState,Vocabulary,Settings} from '../types';
export function useLearning(){
 const [warning,setWarning]=useState('');
 const [state,setState]=useState<LearningState>(()=>{try{const v=localStorage.getItem(STORAGE_KEY),s=v?validateState(JSON.parse(v)):defaults();if(!localStorage.getItem(VOCAB_SOURCE_KEY)&&localStorage.getItem(VOCAB_KEY))return mergeSettings(s,{view:'learn',topic:'all',filter:'all',search:'',lastId:''});return s;}catch{return defaults();}});
 const [vocabulary,setVocabulary]=useState<Vocabulary>(()=>{try{return resolveVocabulary(initial,localStorage.getItem(VOCAB_KEY),localStorage.getItem(VOCAB_SOURCE_KEY));}catch{return initial;}});
 const [hasImported,setHasImported]=useState(()=>{try{return !!localStorage.getItem(VOCAB_KEY);}catch{return false;}});
 useEffect(()=>{try{if(!localStorage.getItem(VOCAB_SOURCE_KEY))localStorage.setItem(VOCAB_SOURCE_KEY,'builtin');}catch{setWarning('浏览器未能保存词库选择，请及时导出学习备份。');}},[]);
 useEffect(()=>{try{const raw=localStorage.getItem(STORAGE_KEY);if(raw)validateState(JSON.parse(raw));const custom=localStorage.getItem(VOCAB_KEY);if(custom)validateVocabulary(JSON.parse(custom));}catch{setWarning('本地保存的数据损坏或版本不受支持，已载入默认值。原数据未自动覆盖；请先导出备份再尝试恢复。');}},[]);
 const update=useCallback((fn:(s:LearningState)=>LearningState)=>{setState(s=>{const n=fn(s);try{localStorage.setItem(STORAGE_KEY,JSON.stringify(n));}catch{setWarning('浏览器未能保存数据，请及时导出备份。');}return n;});},[]);
 const settings=useCallback((p:Partial<Settings>)=>update(s=>mergeSettings(s,p)),[update]);
 const installVocabulary=useCallback((v:Vocabulary)=>{const clean=validateVocabulary(v);localStorage.setItem(VOCAB_KEY,JSON.stringify(clean));localStorage.setItem(VOCAB_SOURCE_KEY,'custom');setVocabulary(clean);setHasImported(true);},[]);
 const useBuiltin=useCallback(()=>{localStorage.setItem(VOCAB_SOURCE_KEY,'builtin');setVocabulary(initial);settings({topic:'all',filter:'all',search:'',lastId:''});},[settings]);
 const useImported=useCallback(()=>{const raw=localStorage.getItem(VOCAB_KEY);if(!raw)throw Error('当前没有保存的导入词库。');const v=validateVocabulary(JSON.parse(raw));localStorage.setItem(VOCAB_SOURCE_KEY,'custom');setVocabulary(v);settings({topic:'all',filter:'all',search:'',lastId:''});},[settings]);
 const restore=useCallback((s:LearningState,v?:Vocabulary)=>{
  const valid=validateState(s);const validV=v?validateVocabulary(v):undefined;
  const oldV=localStorage.getItem(VOCAB_KEY);const oldS=localStorage.getItem(STORAGE_KEY);const oldSource=localStorage.getItem(VOCAB_SOURCE_KEY);
  try{if(validV){localStorage.setItem(VOCAB_KEY,JSON.stringify(validV));localStorage.setItem(VOCAB_SOURCE_KEY,'custom');}localStorage.setItem(STORAGE_KEY,JSON.stringify(valid));}catch(e){try{if(oldV===null)localStorage.removeItem(VOCAB_KEY);else localStorage.setItem(VOCAB_KEY,oldV);if(oldS===null)localStorage.removeItem(STORAGE_KEY);else localStorage.setItem(STORAGE_KEY,oldS);if(oldSource===null)localStorage.removeItem(VOCAB_SOURCE_KEY);else localStorage.setItem(VOCAB_SOURCE_KEY,oldSource);}catch{}throw e;}
  if(validV){setVocabulary(validV);setHasImported(true);}setState(valid);setWarning('');
 },[]);
 useEffect(()=>{const media=window.matchMedia('(prefers-color-scheme: dark)');const apply=()=>document.documentElement.dataset.theme=state.settings.theme==='system'?(media.matches?'dark':'light'):state.settings.theme;apply();media.addEventListener('change',apply);return()=>media.removeEventListener('change',apply);},[state.settings.theme]);
 return {state,update,settings,vocabulary,installVocabulary,useBuiltin,useImported,hasImported,builtinCount:initial.entries.length,restore,warning,setWarning};
}
