import {useState} from 'react';
import {ACTIVE_PROFILE_KEY,PROFILE_STORAGE_KEY,PRIMARY_PROFILE,parseProfiles,resolveProfile} from '../core/account/localProfiles';
import { GameShell } from '../components/layout/GameShell';
import { HomePage } from '../pages/HomePage';
import { CharacterPage } from '../pages/CharacterPage';
import { ExplorePage } from '../pages/ExplorePage';
import { InventoryPage } from '../pages/InventoryPage';
import { CodexPage } from '../pages/CodexPage';
import { QuestsPage } from '../pages/QuestsPage';
import { ShopPage } from '../pages/ShopPage';
import { WorkshopPage } from '../pages/WorkshopPage';
import { RaptorLabPage } from '../pages/RaptorLabPage';
import { EveLabPage } from '../pages/EveLabPage';
import { SettingsPage } from '../pages/SettingsPage';
import { CivilizationPage } from '../pages/CivilizationPage';
import { useLocalSave } from '../features/save/useLocalSave';
import { useRoute } from './useRoute';

function initialProfile(){
 try{return resolveProfile(parseProfiles(localStorage.getItem(PROFILE_STORAGE_KEY)),sessionStorage.getItem(ACTIVE_PROFILE_KEY));}catch{return PRIMARY_PROFILE.id;}
}
export function App(){
 const [profileId,setProfileId]=useState<string>(initialProfile);
 function switchProfile(id:string){
  const selected=resolveProfile(parseProfiles(localStorage.getItem(PROFILE_STORAGE_KEY)),id);
  if(selected!==id)throw new Error('找不到指定訪客。');
  sessionStorage.setItem(ACTIVE_PROFILE_KEY,id);
  setProfileId(id);
 }
 return <ProfileGame key={profileId} profileId={profileId} switchProfile={switchProfile}/>;
}
function ProfileGame({profileId,switchProfile}:{profileId:string;switchProfile:(id:string)=>void}){
  const route = useRoute();
  const save = useLocalSave(profileId);
  return (
    <GameShell active={route}>
      {route === 'home' ? <HomePage save={save} /> :
        route === 'character' ? <CharacterPage save={save} /> :
        route === 'explore' ? <ExplorePage save={save} /> :
        route === 'inventory' ? <InventoryPage save={save} /> :
        route === 'codex' ? <CodexPage save={save} /> :
        route === 'crafting' ? <WorkshopPage save={save} /> :
        route === 'shop' ? <ShopPage save={save} /> :
        route === 'quests' ? <QuestsPage save={save} /> :
        route === 'eve-lab' ? <EveLabPage/> :
        route === 'raptor-lab' ? <RaptorLabPage/> :
        route === 'settings' ? <SettingsPage save={save} profileId={profileId} switchProfile={switchProfile} /> :
        <CivilizationPage save={save} />}
    </GameShell>
  );
}
