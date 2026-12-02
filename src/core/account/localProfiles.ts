import {releaseStorage} from '../release/channel';
/** Local visitor profiles are not authenticated accounts or trusted online assets. */
export const PRIMARY_PROFILE={id:'primary',name:'原有訪客'} as const;
export interface LocalProfile{readonly id:string;readonly name:string}
export const PROFILE_LIMIT=8;
export const PROFILE_STORAGE_KEY=releaseStorage.profiles;
export const ACTIVE_PROFILE_KEY=releaseStorage.active;
export function validProfileId(id:unknown):id is string{
 return typeof id==='string'&&(id==='primary'||/^profile\.[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id));
}
export function parseProfiles(raw:string|null):LocalProfile[]{
 if(raw===null)return [PRIMARY_PROFILE];
 const value:unknown=JSON.parse(raw);
 if(!Array.isArray(value)||value.length>=PROFILE_LIMIT)throw new Error('訪客清單格式無效。');
 const result:LocalProfile[]=[PRIMARY_PROFILE];
 for(const row of value){
  if(!row||typeof row!=='object'||!validProfileId(row.id)||row.id==='primary'||typeof row.name!=='string'||row.name.trim()!==row.name||row.name.length<1||row.name.length>24||result.some(p=>p.id===row.id))throw new Error('訪客清單格式無效。');
  result.push({id:row.id,name:row.name});
 }
 return result;
}
export function createProfile(profiles:readonly LocalProfile[],name:string,id:string):LocalProfile{
 const clean=name.trim();
 if(profiles.length>=PROFILE_LIMIT)throw new Error('本機訪客數量已達上限。');
 if(!clean||clean.length>24)throw new Error('名稱須為1至24字元。');
 if(!validProfileId(id)||id==='primary'||profiles.some(p=>p.id===id))throw new Error('訪客ID無效。');
 return {id,name:clean};
}
export function resolveProfile(profiles:readonly LocalProfile[],id:string|null):string{
 return profiles.find(p=>p.id===id)?.id??PRIMARY_PROFILE.id;
}
