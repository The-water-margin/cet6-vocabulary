export type Status='new'|'unknown'|'fuzzy'|'mastered';
export type Mode='all'|'hide-zh'|'hide-en';
export type View='learn'|'topics'|'favorites'|'quiz'|'sprint'|'stats'|'settings';
export interface Entry {id:string;topicId:string;page:number;row:number;english:string;chinese:string;original?:{english:string;chinese:string};note?:string}
export interface Vocabulary {schemaVersion:1;title:string;source:string;notice:string;topics:{id:string;name:string}[];entries:Entry[]}
export interface WordRecord {status:Status;favorite:boolean;seenAt?:string;updatedAt?:string}
export interface DayRecord {learned:string[];tested:string[];answers:number}
export interface TestRecord {id:string;date:string;total:number;mastered:number;fuzzy:number;unknown:number;items:{id:string;status:Status}[]}
export interface Settings {mode:Mode;theme:'light'|'dark'|'system';goal:number;voice:'en-US'|'en-GB';slow:boolean;view:View;topic:string;filter:string;search:string;focus:boolean;lastId:string}
export interface LearningState {schemaVersion:1;records:Record<string,WordRecord>;days:Record<string,DayRecord>;tests:TestRecord[];settings:Settings}
declare global {interface Window {}}
