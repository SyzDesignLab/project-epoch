import { useState } from 'react';
import type { ItemDefinitionId } from '../../core/model/ids';
import { assetUrl, itemIcon } from '../../data/assets';

function AssetIcon({ src, fallback, size }: {src:string;fallback:string;size:number}) {
  const [failed,setFailed]=useState(false);
  return failed?<span className="item-symbol" aria-hidden="true">{fallback}</span>:
    <img className="game-item-icon" src={src} alt="" aria-hidden="true" draggable={false} width={size} height={size} onError={()=>setFailed(true)} />;
}
/** Text names remain present beside decorative images. Missing textures never break actions. */
export function ItemIcon({ id, fallback='◆', size=32 }: {id:ItemDefinitionId;fallback?:string;size?:number}) {
  const asset=itemIcon(id);
  return asset?<AssetIcon key={asset.key} src={assetUrl(asset)} fallback={fallback} size={size}/>:<span className="item-symbol" aria-hidden="true">{fallback}</span>;
}
