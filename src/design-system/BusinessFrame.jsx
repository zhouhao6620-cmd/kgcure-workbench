import { ChevronRight, Pencil, Pin, Settings, Share2, Trash2 } from 'lucide-react';
import { ConversationExportIcon, ExportFormatOptions } from './ExportFormatOptions.jsx';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { WorkspaceNavigation, WorkspaceFloatingTools } from './WorkspaceNavigation.jsx';
import { BillingInviteDialog } from "../pages/BillingUsage.jsx";
import { Button, Modal, cx } from '../design-preview/components.jsx';
import { DeleteResearchSpaceDialog } from './ResearchSpaces.jsx';
import { spaceOwnerId } from './space-access.js';
const SCENES={evidence:'/workspace/evidence-search',topic:'/workspace/topic-selection',grant:'/workspace/grant-application',drawing:'/workspace/scientific-drawing'};
const SPACES=[{id:'db79430b945744a4aa9b3676d21f5fba',name:'神经发育障碍'}];

function HistoryActionsMenu({id, trigger, menuRef, onClose, onAction}) {
  const [exportOpen, setExportOpen] = useState(false);
  const [inlineExport, setInlineExport] = useState(false);
  const exportButtonRef = useRef(null);
  const formatsRef = useRef(null);
  const focusFormatOnOpen = useRef(false);
  const formatsId = `${id}-formats`;

  useLayoutEffect(() => {
    const menu = menuRef.current;
    function placeMenu() {
      const inset = 8;
      const gap = 4;
      const {right, bottom} = trigger.getBoundingClientRect();
      const {offsetWidth, offsetHeight} = menu;
      const left = Math.max(inset, Math.min(right - offsetWidth, window.innerWidth - offsetWidth - inset));
      const top = Math.max(inset, Math.min(bottom + gap, window.innerHeight - offsetHeight - inset));
      const fitsToRight = left + 2 * offsetWidth + gap + inset <= window.innerWidth;
      const hasRoomForFlyout = fitsToRight && window.innerHeight >= 200;

      menu.style.left = `${left}px`;
      menu.style.top = `${top}px`;
      setInlineExport(!hasRoomForFlyout);
      if (formatsRef.current && hasRoomForFlyout) {
        formatsRef.current.style.top = `${exportButtonRef.current.offsetTop}px`;
      }
    }
    placeMenu();
    window.addEventListener('resize', placeMenu);
    return () => window.removeEventListener('resize', placeMenu);
  }, [trigger, menuRef, exportOpen, inlineExport]);

  useLayoutEffect(() => {
    menuRef.current.querySelector('button')?.focus({preventScroll:true});
  }, [menuRef]);

  useLayoutEffect(() => {
    if (!exportOpen || !focusFormatOnOpen.current) return;
    focusFormatOnOpen.current = false;
    formatsRef.current.querySelector('button')?.focus();
  }, [exportOpen]);

  function focusExportFormats() {
    if (exportOpen) {
      formatsRef.current.querySelector('button')?.focus();
      return;
    }
    focusFormatOnOpen.current = true;
    setExportOpen(true);
  }

  function handleMenuKey(event) {
    const inFormats = formatsRef.current?.contains(event.target);
    if (event.key === 'Escape' || (event.key === 'ArrowLeft' && inFormats)) {
      event.preventDefault();
      event.stopPropagation();
      if (exportOpen) {
        exportButtonRef.current.focus();
        setExportOpen(false);
      } else {
        onClose(true);
      }
      return;
    }
    if (event.key === 'Tab') {
      onClose(true);
      return;
    }
    if (event.key === 'ArrowRight' && event.target === exportButtonRef.current) {
      event.preventDefault();
      focusExportFormats();
      return;
    }

    const menu = inFormats ? formatsRef.current : event.currentTarget;
    const items = Array.from(menu.querySelectorAll(':scope > button'));
    const index = items.indexOf(event.target);
    let next;
    switch (event.key) {
      case 'ArrowDown': next = items[(index + 1) % items.length]; break;
      case 'ArrowUp': next = items[(index + items.length - 1) % items.length]; break;
      case 'Home': next = items[0]; break;
      case 'End': next = items.at(-1); break;
      default: return;
    }
    event.preventDefault();
    if (!inFormats && next !== exportButtonRef.current) setExportOpen(false);
    next?.focus();
  }

  return <div
    id={id}
    className={cx('sp-history-menu', 'ds-history-actions', inlineExport && 'is-inline-export')}
    ref={menuRef}
    role="menu"
    aria-label="历史对话操作"
    onKeyDown={handleMenuKey}
    onBlur={event => {
      const next = event.relatedTarget;
      if (next && next !== trigger && !event.currentTarget.contains(next)) onClose();
    }}
  >
    <button type="button" role="menuitem" tabIndex={-1} onClick={() => onAction('rename')}><Pencil size={14}/>重命名</button>
    <button type="button" role="menuitem" tabIndex={-1} onClick={() => onAction('share')}><Share2 size={14}/>分享</button>
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      ref={exportButtonRef}
      aria-haspopup="menu"
      aria-expanded={exportOpen}
      aria-controls={exportOpen ? formatsId : undefined}
      onPointerEnter={event => {
        if (!inlineExport && event.pointerType === 'mouse') setExportOpen(true);
      }}
      onClick={() => {
        if (inlineExport && exportOpen) setExportOpen(false);
        else focusExportFormats();
      }}
    >
      <ConversationExportIcon size={14} aria-hidden="true"/>导出<ChevronRight aria-hidden="true" className="ds-history-export-arrow" size={14}/>
    </button>
    {exportOpen && <div id={formatsId} className="sp-history-menu ds-history-export-menu" ref={formatsRef} role="menu" aria-label="导出格式">
      <ExportFormatOptions role="menuitem" tabIndex={-1} onExport={format => onAction('export', format)}/>
    </div>}
    <hr/>
    <button type="button" role="menuitem" tabIndex={-1} className="sp-danger-text" onClick={() => onAction('hide')}><Trash2 size={14}/>删除</button>
  </div>;
}

export function BusinessFrame({path,inlineChatNavigation=false,filePreviewOpen=false,account,approvalCount,accountTier,accountQuotaRemaining,collapsed,mobileOpen,onCollapsed,onMobileOpen,onNavigate,onSearch,onNotice,sessions,spaces=SPACES,onSessionAction,onSpaceAction,children}) {
 const [dialog,setDialog]=useState(null);
 const [historyMenu,setHistoryMenu]=useState(null),[historyDialog,setHistoryDialog]=useState(null),[historyTitle,setHistoryTitle]=useState('');
 const [spaceMenu,setSpaceMenu]=useState(null),[spaceDialog,setSpaceDialog]=useState(null);
 const historyRef=useRef(null),spaceRef=useRef(null);
 const historyMenuId=useId();
 const historyItem=historyMenu&&sessions?.find(item=>item.id===historyMenu.id);
 useEffect(()=>{
  function pointer(event){
   if(!historyRef.current?.contains(event.target)&&!event.target.closest('.sp-history-more'))setHistoryMenu(null);
   if(!spaceRef.current?.contains(event.target)&&!event.target.closest('.sp-space-more'))setSpaceMenu(null);
  }
  function key(event){if(event.key==='Escape'){setHistoryMenu(null);setHistoryDialog(null);setSpaceMenu(null);setSpaceDialog(null);}}
  document.addEventListener('pointerdown',pointer);document.addEventListener('keydown',key);
  return()=>{document.removeEventListener('pointerdown',pointer);document.removeEventListener('keydown',key);};
 },[]);
 function closeHistory(restoreFocus){
  if(restoreFocus)historyMenu?.trigger.focus({preventScroll:true});
  setHistoryMenu(null);
 }
 function historyAction(type,format){
  const item=historyItem;
  closeHistory(true);
  if(type==='share'){onSessionAction?.('share',item);return;}
  if(type==='export'){onSessionAction?.('export',item,format);return;}
  if(type==='rename')setHistoryTitle(item.title);
  setHistoryDialog({type,item});
 }
 function openHistory(item,trigger){
  setHistoryMenu(current=>current?.id===item.id?null:{id:item.id,trigger});
 }
 function openSpaceMenu(item,trigger){
  if(spaceMenu?.item.id===item.id){setSpaceMenu(null);return;}
  const r=trigger.getBoundingClientRect();
  setHistoryMenu(null);
  setSpaceMenu({item,x:Math.max(8,Math.min(innerWidth-206,r.right-190)),y:Math.max(8,Math.min(innerHeight-174,r.bottom+4))});
 }
 function spaceAction(type){
  const item=spaceMenu?.item;
  if(!item)return;
  setSpaceMenu(null);
  if(type!=='delete'){onSpaceAction?.(type,item);return;}
  setSpaceDialog({type,item});
 }
 const newTask=()=>onNavigate('/workspace/chats/new');
 useEffect(()=>{function keys(e){if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='j'){e.preventDefault();newTask();}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();onSearch();}}document.addEventListener('keydown',keys);return()=>document.removeEventListener('keydown',keys);},[onNavigate,onSearch]);
 const isChat=path.startsWith('/workspace/chats/')&&path!=='/workspace/chats/new';
 return <div className={cx('sp-design-app business-workspace',collapsed&&'sp-nav-collapsed',mobileOpen&&'sp-mobile-open',isChat&&'ds-is-chat',filePreviewOpen&&'ds-conversation-preview-open')}>
  {mobileOpen&&<button type="button" className="sp-nav-scrim" aria-label="关闭导航遮罩" onClick={()=>onMobileOpen(false)}/>}
  <WorkspaceNavigation account={account} approvalCount={approvalCount} accountTier={accountTier} accountQuotaRemaining={accountQuotaRemaining} collapsed={collapsed} mobileOpen={mobileOpen} onCollapse={()=>{onCollapsed(true);onMobileOpen(false);}} onNewTask={newTask} onScene={scene=>onNavigate(SCENES[scene])} onCapabilities={kind=>onNavigate('/workspace/'+(kind==='skill'?'skills':'agents'))} activeScene={Object.keys(SCENES).find(k=>SCENES[k]===path)} activeCapability={path.startsWith('/workspace/skills')?'skill':path.startsWith('/workspace/agents')?'agent':null} filesActive={path==='/workspace/my-files'} spaces={spaces} sessions={sessions} historyLabel="最近的对话" currentId={isChat?path.split('/').pop():null} onFiles={()=>onNavigate('/workspace/my-files')} onAllSpaces={()=>onNavigate('/workspace/research-space')} onSpace={item=>onNavigate('/workspace/research-space/'+item.id)} onNewSpace={()=>onNavigate('/workspace/research-space')} spaceMenuId={spaceMenu?.item.id} onSpaceMenu={openSpaceMenu} historyMenuId={historyItem?.id} historyMenuControlId={historyMenuId} allowReadOnlyHistoryActions onHistoryMenu={openHistory} onOpenSession={item=>onNavigate('/workspace/chats/'+item.id,{state:{conversationDemoEntry:true}})} onSearch={onSearch} onNavigate={onNavigate} onAccountAction={setDialog} onNotice={onNotice}/>
  <main className="main ds-business-main">{!inlineChatNavigation&&<div className="ds-floating-tools"><WorkspaceFloatingTools onNewTask={newTask} onSearch={onSearch} onExpand={()=>{onCollapsed(false);onMobileOpen(true);}}/></div>}{children}</main>
  {historyItem&&<HistoryActionsMenu key={historyItem.id} id={historyMenuId} trigger={historyMenu.trigger} menuRef={historyRef} onClose={closeHistory} onAction={historyAction}/>}
  {spaceMenu&&<div className="sp-history-menu" ref={spaceRef} role="menu" aria-label="科研空间操作" style={{left:spaceMenu.x,top:spaceMenu.y}}>
   <button type="button" role="menuitem" onClick={()=>spaceAction('pin')}><Pin size={14}/>{spaceMenu.item.pinned?'取消置顶':'置顶'}</button>
   {spaceOwnerId(spaceMenu.item)===account?.id&&<>
    <button type="button" role="menuitem" onClick={()=>spaceAction('settings')}><Settings size={14}/>科研空间设置</button>
    <hr/><button type="button" role="menuitem" className="sp-danger-text" onClick={()=>spaceAction('delete')}><Trash2 size={14}/>删除</button>
   </>}
  </div>}
  {historyDialog&&<Modal title={historyDialog.type==='rename'?'重命名对话':'删除对话'} onClose={()=>setHistoryDialog(null)}>
   {historyDialog.type==='rename'?<form onSubmit={event=>{
    event.preventDefault();
    if(!historyTitle.trim())return;
    onSessionAction?.('rename',historyDialog.item,historyTitle.trim());
    setHistoryDialog(null);
   }}>
    <label className="sp-field"><span>对话名称</span><input required aria-label="对话名称" value={historyTitle} onChange={event=>setHistoryTitle(event.target.value)}/></label>
    <div className="sp-dialog-actions"><Button onClick={()=>setHistoryDialog(null)}>取消</Button><button type="submit" className="sp-button sp-button-primary">保存</button></div>
   </form>:<>
    <p className="ds-prose">从本地导航与搜索中隐藏此条目，保留会话数据与直接访问地址。</p>
    <div className="sp-dialog-actions"><Button onClick={()=>setHistoryDialog(null)}>取消</Button><Button variant="danger" onClick={()=>{onSessionAction?.('hide',historyDialog.item);setHistoryDialog(null);}}>确认删除</Button></div>
   </>}
  </Modal>}
  {spaceDialog&&<DeleteResearchSpaceDialog space={spaceDialog.item} onClose={()=>setSpaceDialog(null)}
   onDelete={()=>{onSpaceAction?.('delete',spaceDialog.item);setSpaceDialog(null);}}/>}
    {dialog==='invite'&&<BillingInviteDialog onClose={()=>setDialog(null)}/>}
{dialog==='logout'&&<Modal title={dialog==='logout'?'退出登录':'邀请好友'} onClose={()=>setDialog(null)}><p className="sp-dialog-copy">{dialog==='logout'?'退出当前本地演示，返回欢迎页。':'邀请好友体验 KGcure 学术科研工作台。邀请链接将在接入账户服务后提供。'}</p><div className="sp-dialog-actions"><Button onClick={()=>setDialog(null)}>{dialog==='logout'?'取消':'知道了'}</Button>{dialog==='logout'&&<Button variant="danger" onClick={()=>{setDialog(null);onNavigate('/welcome');}}>退出登录</Button>}</div></Modal>}
 </div>;
}
