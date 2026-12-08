import { FollowUpQuestions } from './ConversationPrompt.jsx';
import { RecommendationHeading } from './RecommendationHeading.jsx';
import { SourceConfiguration, taskMaterialsConfirmed } from './TaskConfiguration.jsx';
import { useContext, useEffect, useRef, useState } from 'react';
import { FileText, Folder, RotateCcw } from 'lucide-react';
import { HOME_COPY } from '../design-preview/data.js';
import { AgentCard, Button, Composer, IconButton, Modal, SkillCard } from '../design-preview/components.jsx';
import { AgentIdentity, ConversationCapabilityLabel, FilePanelToggle, TaskJourney, conversationCapabilityName } from '../design-preview/ConversationPatterns.jsx';
import { ConversationFileCards, ConversationFilesPanel, useConversationFileDrawer } from './ConversationFiles.jsx';
import { BUSINESS_AGENTS, BUSINESS_SKILLS, BUSINESS_SPACES, capabilityById, capabilityPath } from '../content/catalog.js';
import { ResearchThinking, freeThinkingDuration } from './ResearchActivity.jsx';
import { downloadConversation } from '../content/conversation-transcript.js';
import { canUseCapability, EXCLUSIVE_AGENT_REQUIREMENT } from '../content/membership.js';
import { addComposerAttachments, ComposerSources } from './composer-sources.js';
import { researchRecordFolderId } from './space-access.js';
import './research.css';
const uid=()=>crypto.randomUUID();
const overviewSteps = [
 ['记录科研目标', '保留本轮提出的科研问题、材料名称和选择的模型。'],
 ['核对任务归属', '检查本轮对话是否归入科研空间，并保留已选目录。'],
 ['匹配科研能力', '按研究主题和任务类别筛选目录中的候选能力。', 'search'],
 ['整理任务入口', '准备可继续补充的研究方向和可用于配置任务的能力。', 'folder'],
];

function overviewMessage(topic) {
 return { id: uid(), role: 'assistant', type: 'overview', topic, activityStartedAt: Date.now() };
}
export function makeSession(data={}){
 const item=typeof data.ability==='string'?capabilityById(data.ability):data.ability;
 const question=data.text?.trim()||(item?'使用「'+item.name+'」，请协助我完成科研任务。':'请根据我的研究目标推荐合适的科研能力。');
 return {id:uid(),title:question.slice(0,28),model:data.model||'pro',space:data.space||null,origin:data.origin,attachments:data.attachments||[],createdAt:Date.now(),messages:[{id:uid(),role:'user',text:question,attachments:data.attachments||[],capabilityId:item?.id}, item ? {id:uid(),role:'assistant',type:'config',capabilityId:item.id,topic:question} : overviewMessage(question)],files:[]};
}
function confirmConfiguration(messages, message, item, config) {
 return [
  ...messages.map(entry => entry.id === message.id ? { ...entry, configured: true, config } : entry),
  { id: uid(), role: 'user', type: 'configuration-confirmation', text: taskMaterialsConfirmed, capabilityId: item.id, attachments: config.attachments },
  { id: uid(), role: 'assistant', type: 'running', capabilityId: item.id, topic: message.topic, config },
 ];
}

export function ResearchConversationDemo({ definition, ...props }) {
 const [replay, setReplay] = useState(0);
 return <ConversationReplay key={replay} definition={definition} onReplay={() => setReplay(value => value + 1)} {...props} />;
}

function ConversationReplay({ definition, onReplay, ...props }) {
 const item = capabilityById(definition.ability);
 const [example] = useState(() => {
  const initial = makeSession({ ability: item, text: '使用「'+conversationCapabilityName(item)+'」，请协助我完成科研任务。' });
  const config = {
   values: Object.fromEntries(definition.values.map((value, index) => [index, value])),
   attachments: definition.attachment ? [{ id: uid(), name: definition.attachment }] : [],
   language: '中文', mode: '深度', model: initial.model,
  };
  return {
   initial: { ...initial, id: definition.id, title: definition.title, messages: initial.messages.slice(0, 1) },
   pending: { ...initial.messages[1], config },
  };
 });
 const [session, setSession] = useState(example.initial);

 useEffect(() => {
  const timer = window.setTimeout(() => setSession(current => ({
   ...current,
   messages: [current.messages[0], example.pending, ...current.messages.slice(1)],
  })), 1300);
  return () => window.clearTimeout(timer);
 }, [example]);

 return <ResearchConversation {...props} session={session} onUpdate={setSession} onReplay={onReplay} />;
}

export function ResearchConversation({session,tier,onRequireCapability,onUpdate,onNavigate,delivery,onReplay}){
 const [fileOpen,setFileOpen]=useConversationFileDrawer(delivery.previewOpen);
 const [draft,setDraft]=useState(''),[attachments,setAttachments]=useState([]),[share,setShare]=useState(false);const scroll=useRef(null);
 const isDemo = Boolean(onReplay);
 const spaces=useContext(ComposerSources)?.spaces ?? BUSINESS_SPACES;
 const activeSpace=spaces.find(space=>space.id===session.space);
 const folderId=researchRecordFolderId(activeSpace,session.id,session.origin?.folderId);
 const activeFolder=activeSpace?.folders?.find(folder=>folder.id===folderId);
 const spacePath=[activeSpace?.name || '科研空间',activeFolder?.name].filter(Boolean).join(' - ');
 const latest=useRef(session);latest.current=session;
 const update=next=>onUpdate({...latest.current,...next});
 useEffect(()=>{const panel=scroll.current;if(panel)panel.scrollTop=isDemo&&session.messages.length<=2?0:panel.scrollHeight;},[isDemo,session.messages.length]);
 const selectedCategories=new Set([session.origin?.category,...session.messages.map(x=>capabilityById(x.capabilityId)?.category)].filter(Boolean));
 const context=session.messages.filter(x=>x.role==='user').map(x=>x.text).join(' ');
 const matchingGroups=[];
 if(/文献|证据|PICO|Meta|综述|检索/i.test(context))matchingGroups.push('文献检索','文献研究');
 if(/设计|选题|假说|研究方向/.test(context))matchingGroups.push('科研选题','研究设计');
 if(/数据|分析|模型|统计|回归/.test(context))matchingGroups.push('统计分析','数据建模');
 if(/论文|润色|写作|翻译/.test(context))matchingGroups.push('论文写作');
 if(/基金|标书|申报/.test(context))matchingGroups.push('基金申报');
 if(/图|绘制/.test(context))matchingGroups.push('科研绘图','科研汇报');
 const preferred=['1042','1028','1003','35a3e188211447888f499c11d0b90345','1001'];
 const relevance=item=>Number(selectedCategories.has(item.category))*10+Number(matchingGroups.includes(item.group))*5+Number(preferred.includes(item.id));
 const rank=list=>[...list].sort((a,b)=>relevance(b)-relevance(a));
 const skills=rank(BUSINESS_SKILLS).slice(0,3),agents=rank(BUSINESS_AGENTS).slice(0,2);
 function send(){if(!draft.trim()&&!attachments.length)return;const text=draft.trim()||'请结合附件继续整理科研任务。';update({messages:[...session.messages,{id:uid(),role:'user',text,attachments},overviewMessage(text)]});setDraft('');setAttachments([]);}
 function call(item){if(!onRequireCapability(item))return;const topic=session.messages.filter(x=>x.role==='user').at(-1)?.text||session.title;update({messages:[...session.messages,{id:uid(),role:'user',text:'使用「'+item.name+'」，结合当前研究问题与材料继续。',capabilityId:item.id,attachments:[]},{id:uid(),role:'assistant',type:'config',capabilityId:item.id,topic}]});}
 function confirm(message,item,config){
  if(!onRequireCapability(item))return;
  update({messages:confirmConfiguration(session.messages,message,item,config)});
 }
 function finish(message,item){if(!canUseCapability(item,tier))return;const current=latest.current;if(current.messages.find(x=>x.id===message.id)?.type!=='running')return;const fields=item.fields.map((f,i)=>'### '+f.label+'\n\n'+(message.config.values[i]||'未填写')).join('\n\n');const content='# '+item.name+' · 任务说明\n\n> 本地前端预览生成的任务配置与计划；未执行真实科研检索、统计或模型推理，不包含研究结论。\n\n## 研究目标\n\n'+message.topic+'\n\n## 已确认输入\n\n'+fields+'\n\n## 运行配置\n\n模型：'+current.model+'\n语言：'+message.config.language+'\n调用模式：'+message.config.mode+'\n\n## 材料名称\n\n'+(message.config.attachments.map(x=>x.name).join('\n')||'未选择附件')+'\n\n## 任务计划\n\n'+(item.kind==='skill'?['核对输入与适用条件','整理任务配置与交付要求']:item.steps).map((x,i)=>(i+1)+'. '+x).join('\n')+'\n\n## 正式运行的预期交付\n\n'+item.deliverables+'\n\n## 能力来源\n\n'+(item.sourcePath?'https://ai.kgcure.com'+item.sourcePath:'数愈科研工作台设计样例');const name=item.name.slice(0,24)+'_任务说明_本地预览';update({messages:current.messages.map(x=>x.id===message.id?{...x,type:'completed'}:x),files:[...current.files,{id:message.id+'-md',messageId:message.id,name:name+'.md',content,type:'MD'},{id:message.id+'-word',messageId:message.id,name:name+'.docx',content,type:'DOCX'}]});}
 function renderFiles(messageId) {
  const files = session.files.filter(file => file.messageId === messageId);
  return files.length > 0 && <div className="sp-source-deliveries">
   <ConversationFileCards files={files} delivery={delivery}/>
  </div>;
 }
 function recommend(){return <><section className="sp-recommendation-group"><RecommendationHeading kind="skill">推荐科研 Skill</RecommendationHeading><div className="sp-recommendation-grid sp-three-skills">{skills.map(item=><SkillCard key={item.id} item={item} context="chat" onCall={call} onDetail={x=>onNavigate(capabilityPath(x))}/>)}</div></section><section className="sp-recommendation-group"><RecommendationHeading kind="agent">推荐科研 Agent</RecommendationHeading><div className="sp-two-agents">{agents.map(item=><AgentCard key={item.id} item={item} context="chat" onCall={call}/>)}</div></section><FollowUpQuestions questions={['要准备哪些资料？','怎样明确交付范围？','帮我优化研究问题。']} onChoose={q=>{setDraft(q);requestAnimationFrame(()=>document.querySelector('.ds-research-chat textarea[aria-label="继续对话"]')?.focus());}}/></>;}
 return <div className="ds-research-chat"><div className="ds-research-chat-layout"><div className="ds-research-center"><header className="ds-research-chat-head"><h1>{session.title}</h1><div>{onReplay && <IconButton label="重新演示" onClick={onReplay}><RotateCcw size={16}/></IconButton>}<IconButton label="分享当前示例对话" onClick={()=>setShare(true)}/>{!fileOpen&&!delivery.previewOpen&&<FilePanelToggle open={false} label="文件" text="文件" className="ds-conversation-file-toggle" onToggle={()=>setFileOpen(true)}/>}</div></header><div className="sp-chat-scroll" ref={scroll}><div className="sp-reading-column">{session.origin?.scene&&session.origin.scene!=='drawing'&&<div className="ds-origin-context"><span>{HOME_COPY[session.origin.scene]?.label}</span>{session.origin.task&&<span>{session.origin.task}</span>}{session.origin.configuration&&<span>{Object.values(session.origin.configuration).filter(x=>x&&x!=='自动').join(' · ')||'自动绘图配置'}</span>}</div>}{Boolean(session.space)&&<div className="sp-chat-space"><Folder size={14}/>{spacePath} · 任务归属</div>}{session.messages.map(message=>{const item=capabilityById(message.capabilityId);const confirmed=message.role==='user'&&(message.type==='configuration-confirmation'||message.text.startsWith('我已确认任务配置。\n'));return <article className={'sp-message '+(message.role==='user'?'sp-user-message':'sp-assistant-message')} key={message.id} aria-label={message.role==='user'?'我的消息':'助手回复'}>{message.role==='user'?<div className="sp-user-bubble">{item&&<ConversationCapabilityLabel item={item} name={conversationCapabilityName(item)}/>}<p>{confirmed?taskMaterialsConfirmed:message.text}</p>{!confirmed&&!!message.attachments?.length&&<div className="sp-message-files">{message.attachments.map(x=><span key={x.id}><FileText size={14}/>{x.name}</span>)}</div>}</div>:<div className="sp-assistant-body">{message.type==='transcript'?<><p className="ds-research-transcript">{message.text}</p>{renderFiles(message.id)}</>:message.type==='overview'?<ResearchThinking duration={message.activityStartedAt ? freeThinkingDuration : 0} startedAt={message.activityStartedAt} steps={overviewSteps}><p>已记录你的研究需求：{message.topic}</p><p>先明确需要完成的任务与交付形式，再选择单项 Skill 或多步骤 Agent。</p><p className="sp-assistant-note">以下为目录推荐与任务配置预览，未调用科研模型。</p>{recommend()}</ResearchThinking>:item&&['config','running'].includes(message.type)&&!canUseCapability(item,tier)?<><p>{EXCLUSIVE_AGENT_REQUIREMENT}</p><Button onClick={()=>onNavigate('/workspace/membership-plans')}>查看会员权益</Button></>:message.type==='config'&&item?<><AgentIdentity item={item} description={item.description}/><SourceConfiguration item={item} topic={message.topic} model={session.model} locked={message.configured} skipped={message.skipped} saved={message.config} initialAttachments={session.attachments} onConfirm={config=>confirm(message,item,config)}/></>:item&&['running','completed'].includes(message.type)?<><TaskJourney steps={item.kind==='skill'?['核对输入','整理任务说明']:(item.steps.length?item.steps:['核对输入','整理任务说明'])} completed={message.type==='completed'} autoRun={message.type==='running'} runtime={message.runtime} onRuntimeChange={runtime=>{const current=latest.current;if(current.messages.find(x=>x.id===message.id)?.type!=='running')return;update({messages:current.messages.map(x=>x.id===message.id?{...x,runtime}:x)});}} onComplete={()=>finish(message,item)}/>{message.type==='completed'&&<><p>已将你的输入、材料名称与任务计划整理为可下载的说明文件。正式科研结果需在接通服务并实际执行后取得。</p>{renderFiles(message.id)}{recommend()}</>}</>:null}</div>}</article>;})}</div></div><div className="sp-chat-composer-dock"><Composer chat draft={draft} onDraft={setDraft} model={session.model} onModel={model=>update({model})} ability={null} onAbility={()=>{}} space={session.space} spaces={spaces} attachments={attachments} onAttach={files=>setAttachments(current=>addComposerAttachments(current,files))} onRemove={id=>setAttachments(v=>v.filter(x=>x.id!==id))} onSend={send}/><p className="sp-preview-disclaimer">{onReplay ? '演示对话 · 使用示例数据' : '本地交互预览，不调用真实科研模型；附件仅保留名称'}</p></div></div>{fileOpen&&<ConversationFilesPanel id="conversation-files" files={session.files} delivery={delivery} onClose={()=>setFileOpen(false)}/>}</div>{share&&<Modal title="分享对话" onClose={()=>setShare(false)}><p className="ds-prose">本地预览未启用公开分享。你可以导出此会话的文字与附件名称，保留任务记录。</p><Button onClick={()=>downloadConversation(session)}>导出 Markdown</Button></Modal>}</div>;
}
