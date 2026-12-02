/// <reference types="vite/client" />
import {releaseChannel} from '../release/channel';
export interface OnlineConfig {readonly url:string;readonly key:string}
/** Accept only a hosted project origin and a browser-safe publishable key. */
export function readOnlineConfig(url:unknown,key:unknown):OnlineConfig|null{
 if(typeof url!=='string'||typeof key!=='string'||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key))return null;
 try{
  const u=new URL(url);
  if(u.protocol!=='https:'||!(/^[a-z0-9]+\.supabase\.co$/.test(u.hostname))||u.username||u.password||u.port||u.pathname!=='/'||u.search||u.hash)return null;
  return {url:u.origin,key};
 }catch{return null;}
}
// Separate variables for each environment. Never fall back to a different database.
const configs={
 dev:[import.meta.env.VITE_EPOCH_DEV_SUPABASE_URL,import.meta.env.VITE_EPOCH_DEV_SUPABASE_PUBLISHABLE_KEY],
 staging:[import.meta.env.VITE_EPOCH_STAGING_SUPABASE_URL,import.meta.env.VITE_EPOCH_STAGING_SUPABASE_PUBLISHABLE_KEY],
 live:[import.meta.env.VITE_EPOCH_LIVE_SUPABASE_URL,import.meta.env.VITE_EPOCH_LIVE_SUPABASE_PUBLISHABLE_KEY],
} as const;
export const onlineConfig=readOnlineConfig(...configs[releaseChannel]);
