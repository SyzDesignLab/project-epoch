import {useEffect,useRef,type ReactNode} from 'react';
export function HudModal({title,close,children}:{title:string;close:()=>void;children:ReactNode}){
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const node=dialog.current;if(node&&!node.open)node.showModal();return()=>{if(node?.open)node.close();};},[]);
 return <dialog ref={dialog} className="item-dialog hud-modal" aria-label={title} onCancel={event=>{event.preventDefault();close();}}>
  <div className="item-dialog-content"><header className="item-dialog-header"><h2>{title}</h2><button type="button" className="dialog-close" aria-label="關閉視窗" onClick={close}>×</button></header>{children}</div>
 </dialog>;
}
