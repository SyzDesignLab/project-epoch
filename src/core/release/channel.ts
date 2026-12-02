/// <reference types="vite/client" />
export type ReleaseChannel='dev'|'staging'|'live';
export function channelForMode(mode:string):ReleaseChannel{
 return mode==='staging'?'staging':mode==='live'?'live':'dev';
}
export function saveNamespace(channel:ReleaseChannel){
 const suffix=channel==='dev'?'':'.'+channel;
 return {database:'project-epoch-local'+suffix,profiles:'epoch.local-profiles.v1'+suffix,active:'epoch.active-profile.v1'+suffix};
}
export const releaseChannel=channelForMode(import.meta.env.MODE);
export const releaseStorage=saveNamespace(releaseChannel);
export const channelLabels:Record<ReleaseChannel,string>={dev:'開發版',staging:'測試版',live:'正式版'};
