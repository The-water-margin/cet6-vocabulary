import {useEffect,useState,useCallback} from 'react';
import initial from 'virtual:vocabulary';
import {defaults,STORAGE_KEY,VOCAB_KEY,validateState,validateVocabulary,mergeSettings} from '../utils/model';
import type {LearningState,Vocabulary,Settings} from '../types';
export function useLearning(){
 const [warning,setWarning]=useState('');
 const [state,setState]=useState<LearningState>(()=>{try{const v=localStorage.getItem(STORAGE_KEY);return v?validateState(JSON.parse(v)):defaults();}catch{return defaults();}});
 const [vocabulary,setVocabulary]=useState<Vocabulary>(()=>{try{const v=localStorage.getItem(VOCAB_KEY);return v?validateVocabulary(JSON.parse(v)):initial;}catch{return initial;}});
 useEffect(()=>{try{const raw=localStorage.getItem(STORAGE_KEY);if(raw)validateState(JSON.parse(raw));const custom=localStorage.getItem(VOCAB_KEY);if(custom)validateVocabulary(JSON.parse(custom));}catch{setWarning('本地保存的数据损坏或版本不受支持，已载入默认值。原数据未自动覆盖；请先导出备份再尝试恢复。');}},[]);
 const update=useCallback((fn:(s:LearningState)=>LearningState)=>{setState(s=>{const n=fn(s);try{localStorage.setItem(STORAGE_KEY,JSON.stringify(n));}catch{setWarning('浏览器未能保存数据，请及时导出备份。');}return n;});},[]);
 const settings=useCallback((p:Partial<Settings>)=>update(s=>mergeSettings(s,p)),[update]);
 const installVocabulary=useCallback((v:Vocabulary)=>{const clean=validateVocabulary(v);localStorage.setItem(VOCAB_KEY,JSON.stringify(clean));setVocabulary(clean);},[]);
 const restore=useCallback((s:LearningState,v?:Vocabulary)=>{
  const valid=validateState(s);const validV=v?validateVocabulary(v):undefined;
  const oldV=localStorage.getItem(VOCAB_KEY);const oldS=localStorage.getItem(STORAGE_KEY);
  try{if(validV)localStorage.setItem(VOCAB_KEY,JSON.stringify(validV));localStorage.setItem(STORAGE_KEY,JSON.stringify(valid));}catch(e){try{if(oldV===null)localStorage.removeItem(VOCAB_KEY);else localStorage.setItem(VOCAB_KEY,oldV);if(oldS===null)localStorage.removeItem(STORAGE_KEY);else localStorage.setItem(STORAGE_KEY,oldS);}catch{}throw e;}
  if(validV)setVocabulary(validV);setState(valid);setWarning('');
 },[]);
 useEffect(()=>{const media=window.matchMedia('(prefers-color-scheme: dark)');const apply=()=>document.documentElement.dataset.theme=state.settings.theme==='system'?(media.matches?'dark':'light'):state.settings.theme;apply();media.addEventListener('change',apply);return()=>media.removeEventListener('change',apply);},[state.settings.theme]);
 return {state,update,settings,vocabulary,installVocabulary,restore,warning,setWarning};
}
