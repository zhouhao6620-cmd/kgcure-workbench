import { WorkspaceSelect } from './WorkspaceSelect.jsx';
import { FollowUpQuestions } from './ConversationPrompt.jsx';
import { RecommendationHeading } from './RecommendationHeading.jsx';
import { useContext, useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, FileText, Folder, Layers, RotateCcw, Upload, X } from 'lucide-react';
import { HOME_COPY } from '../design-preview/data.js';
import { AgentCard, AttachmentChip, Button, Composer, IconButton, Modal, SkillCard, SkillGlyph, StatusTag, AgentGlyph, SpaceEmptyIllustration } from '../design-preview/components.jsx';
import { AgentIdentity, DeliveryCard, FilePanelToggle, TaskJourney, ThinkingSummary, conversationCapabilityName } from '../design-preview/ConversationPatterns.jsx';
import { downloadWord } from '../design-preview/word-file.js';
import { BUSINESS_AGENTS, BUSINESS_SKILLS, BUSINESS_SPACES, capabilityById, capabilityPath, downloadText } from '../content/catalog.js';
import { canUseCapability, EXCLUSIVE_AGENT_REQUIREMENT } from '../content/membership.js';
import { addComposerAttachments, ComposerSources } from './composer-sources.js';
import { researchRecordFolderId } from './space-access.js';
import './research.css';
const uid=()=>crypto.randomUUID();
export function makeSession(data={}){
 const item=typeof data.ability==='string'?capabilityById(data.ability):data.ability;
 const question=data.text?.trim()||(item?'使用「'+item.name+'」，请协助我完成科研任务。':'请根据我的研究目标推荐合适的科研能力。');
 return {id:uid(),title:question.slice(0,28),model:data.model||'pro',space:data.space||null,origin:data.origin,attachments:data.attachments||[],createdAt:Date.now(),messages:[{id:uid(),role:'user',text:question,attachments:data.attachments||[],capabilityId:item?.id}, {id:uid(),role:'assistant',type:item?'config':'overview',capabilityId:item?.id,topic:question}],files:[]};
}
function confirmConfiguration(messages, message, item, config) {
 const summary = item.fields.map((field, index) => field.label + '：' + (config.values[index] || '未填写')).join('\n');
 return [
  ...messages.map(entry => entry.id === message.id ? { ...entry, configured: true, config } : entry),
  { id: uid(), role: 'user', text: '我已确认任务配置。\n' + summary, capabilityId: item.id, attachments: config.attachments },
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

export const configurationFields = item => item.fields.length ? item.fields : [
 {label:'研究目标',required:true,description:'说明希望完成的研究任务与交付形式。'},
];

export function SourceConfiguration({item,topic,model,onConfirm,locked,saved,initialAttachments=[]}){
 const fields=configurationFields(item);
 const [values,setValues]=useState(saved?.values||Object.fromEntries(fields.map((f,i)=>[i,i===0&&/主题|研究问题|研究目标|分析要求|任务描述|任务目标/.test(f.label)?topic:'']))),[files,setFiles]=useState(saved?.attachments||initialAttachments),[error,setError]=useState(false),[language,setLanguage]=useState(saved?.language||'中文'),[mode,setMode]=useState(saved?.mode||'深度');
 const required=fields.filter(x=>x.required).length,filled=fields.filter((f,i)=>f.required&&values[i]?.trim()).length;
 return <form className="sp-agent-parameters sp-agent-config sp-refined-config ds-real-config" noValidate onSubmit={e=>{e.preventDefault();if(locked)return;if(filled<required){setError(true);return;}setError(false);onConfirm({values,attachments:files,language,mode,model});}}><header className="sp-refined-config-head"><div><strong>输入配置</strong><p>按此能力的实际要求补充材料，带 * 的为必填项</p></div><StatusTag status={locked?'success':'warning'}>{locked?'已确认':'待确认'}</StatusTag></header>
  <div className="ds-source-fields">{fields.map((field,i)=><label key={i} className="sp-field"><span>{field.label}{field.required&&<b className="sp-required"> *</b>}</span><textarea rows={i===0?2:2} disabled={locked} aria-label={field.label} value={values[i]||''} placeholder={field.example||field.description} aria-invalid={error&&field.required&&!values[i]?.trim()} onChange={e=>setValues({...values,[i]:e.target.value})}/><small>{field.description}</small></label>)}</div>
  <div className="sp-agent-config-grid"><WorkspaceSelect label="调用模式" value={mode} options={['深度','标准']} onChange={setMode} disabled={locked} showLabel/><WorkspaceSelect label="输出语言" value={language} options={['中文','英文']} onChange={setLanguage} disabled={locked} showLabel/></div>
  {!item.materials.includes('不需要用户上传文件') && <>
   <div className="sp-config-material-label">研究资料</div>
   <label className="sp-config-upload">
    <Upload size={20}/><span>上传文件</span>
    <input type="file" multiple disabled={locked} aria-label="任务配置研究资料" onChange={event => {
     const selected = Array.from(event.currentTarget.files, file => ({ id: uid(), name: file.name, size: file.size }));
     setFiles(previous => [...previous, ...selected]);
     event.currentTarget.value = '';
    }}/>
   </label>
   {files.length > 0 && <div className="sp-attachments sp-config-attachments">
    {files.map(file => <AttachmentChip key={file.id} name={file.name}
     onRemove={locked ? undefined : () => setFiles(previous => previous.filter(item => item.id !== file.id))}/>)}
   </div>}
  </>}
  <details className="ds-materials"><summary>材料要求与适用范围<ChevronRight size={14}/></summary><p>{item.materials}</p></details>
  <footer className="sp-parameter-foot">
   <button type="submit" className="sp-button sp-button-primary" disabled={locked}>{locked?'配置已确认':'确认配置并继续'}</button>
   <span>已填写 {filled} / {required} 项必填信息</span>
   {error&&<p role="alert" className="ds-config-error">请补齐所有必填输入后继续。</p>}
  </footer>
 </form>;
}
export function ResearchConversation({session,tier,onRequireCapability,onUpdate,onNavigate,delivery,onReplay}){
 const [draft,setDraft]=useState(''),[attachments,setAttachments]=useState([]),[fileOpen,setFileOpen]=useState(false),[share,setShare]=useState(false);const scroll=useRef(null);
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
 function send(){if(!draft.trim()&&!attachments.length)return;const text=draft.trim()||'请结合附件继续整理科研任务。';update({messages:[...session.messages,{id:uid(),role:'user',text,attachments},{id:uid(),role:'assistant',type:'overview',topic:text}]});setDraft('');setAttachments([]);}
 function call(item){if(!onRequireCapability(item))return;const topic=session.messages.filter(x=>x.role==='user').at(-1)?.text||session.title;update({messages:[...session.messages,{id:uid(),role:'user',text:'使用「'+item.name+'」，结合当前研究问题与材料继续。',capabilityId:item.id,attachments:[]},{id:uid(),role:'assistant',type:'config',capabilityId:item.id,topic}]});}
 function confirm(message,item,config){
  if(!onRequireCapability(item))return;
  update({messages:confirmConfiguration(session.messages,message,item,config)});
 }
 function finish(message,item){if(!canUseCapability(item,tier))return;const current=latest.current;if(current.messages.find(x=>x.id===message.id)?.type!=='running')return;const fields=item.fields.map((f,i)=>'### '+f.label+'\n\n'+(message.config.values[i]||'未填写')).join('\n\n');const content='# '+item.name+' · 任务说明\n\n> 本地前端预览生成的任务配置与计划；未执行真实科研检索、统计或模型推理，不包含研究结论。\n\n## 研究目标\n\n'+message.topic+'\n\n## 已确认输入\n\n'+fields+'\n\n## 运行配置\n\n模型：'+current.model+'\n语言：'+message.config.language+'\n调用模式：'+message.config.mode+'\n\n## 材料名称\n\n'+(message.config.attachments.map(x=>x.name).join('\n')||'未选择附件')+'\n\n## 任务计划\n\n'+(item.kind==='skill'?['核对输入与适用条件','整理任务配置与交付要求']:item.steps).map((x,i)=>(i+1)+'. '+x).join('\n')+'\n\n## 正式运行的预期交付\n\n'+item.deliverables+'\n\n## 能力来源\n\n'+(item.sourcePath?'https://ai.kgcure.com'+item.sourcePath:'数愈科研工作台设计样例');const name=item.name.slice(0,24)+'_任务说明_本地预览';update({messages:current.messages.map(x=>x.id===message.id?{...x,type:'completed'}:x),files:[...current.files,{id:message.id+'-md',messageId:message.id,name:name+'.md',content,type:'MD'},{id:message.id+'-word',messageId:message.id,name:name+'.docx',content,type:'DOCX'}]});}
 function download(file){file.type==='DOCX'?downloadWord(file.name,file.content):downloadText(file.name,file.content);}
 function recommend(){return <><section className="sp-recommendation-group"><RecommendationHeading kind="skill">推荐科研 Skill</RecommendationHeading><div className="sp-recommendation-grid sp-three-skills">{skills.map(item=><SkillCard key={item.id} item={item} context="chat" onCall={call} onDetail={x=>onNavigate(capabilityPath(x))}/>)}</div></section><section className="sp-recommendation-group"><RecommendationHeading kind="agent">推荐科研 Agent</RecommendationHeading><div className="sp-two-agents">{agents.map(item=><AgentCard key={item.id} item={item} context="chat" onCall={call}/>)}</div></section><FollowUpQuestions questions={['要准备哪些资料？','怎样明确交付范围？','帮我优化研究问题。']} onChoose={q=>{setDraft(q);requestAnimationFrame(()=>document.querySelector('.ds-research-chat textarea[aria-label="继续对话"]')?.focus());}}/></>;}
 return <div className="ds-research-chat"><div className="ds-research-chat-layout"><div className="ds-research-center"><header className="ds-research-chat-head"><h1>{session.title}</h1><div>{onReplay && <IconButton label="重新演示" onClick={onReplay}><RotateCcw size={16}/></IconButton>}<IconButton label="分享当前示例对话" onClick={()=>setShare(true)}/><FilePanelToggle open={fileOpen} controls="conversation-files" onToggle={()=>setFileOpen(!fileOpen)}/></div></header><div className="sp-chat-scroll" ref={scroll}><div className="sp-reading-column">{session.origin?.scene&&session.origin.scene!=='drawing'&&<div className="ds-origin-context"><span>{HOME_COPY[session.origin.scene]?.label}</span>{session.origin.task&&<span>{session.origin.task}</span>}{session.origin.configuration&&<span>{Object.values(session.origin.configuration).filter(x=>x&&x!=='自动').join(' · ')||'自动绘图配置'}</span>}</div>}{Boolean(session.space)&&<div className="sp-chat-space"><Folder size={14}/>{spacePath} · 任务归属</div>}{session.messages.map(message=>{const item=capabilityById(message.capabilityId);return <article className={'sp-message '+(message.role==='user'?'sp-user-message':'sp-assistant-message')} key={message.id} aria-label={message.role==='user'?'我的消息':'助手回复'}>{message.role==='user'?<div className="sp-user-bubble">{item&&<span className="sp-message-capability">{item.kind==='skill'?<SkillGlyph size={14}/>:<AgentGlyph size={14}/>} {conversationCapabilityName(item)}</span>}<p>{message.text.startsWith("我已确认任务配置。")?<><span className="sp-user-confirmation-title">我已确认任务配置。</span>{message.text.slice("我已确认任务配置。".length)}</>:message.text}</p>{!!message.attachments?.length&&<div className="sp-message-files">{message.attachments.map(x=><span key={x.id}><FileText size={14}/>{x.name}</span>)}</div>}</div>:<div className="sp-assistant-body">{message.type==='overview'?<><ThinkingSummary label="任务理解" duration="本地预览"><p>保留你的问题、材料名称、模型与任务归属；可以继续补充信息，或选择对应能力确认输入。</p></ThinkingSummary><p>已记录你的研究需求：{message.topic}</p><p>先明确需要完成的任务与交付形式，再选择单项 Skill 或多步骤 Agent。</p><p className="sp-assistant-note">以下为目录推荐与任务配置预览，未调用科研模型。</p>{recommend()}</>:item&&['config','running'].includes(message.type)&&!canUseCapability(item,tier)?<><p>{EXCLUSIVE_AGENT_REQUIREMENT}</p><Button onClick={()=>onNavigate('/workspace/membership-plans')}>查看会员权益</Button></>:message.type==='config'&&item?<><AgentIdentity item={item} description={item.description}/><SourceConfiguration item={item} topic={message.topic} model={session.model} locked={message.configured} saved={message.config} initialAttachments={session.attachments} onConfirm={config=>confirm(message,item,config)}/></>:item&&['running','completed'].includes(message.type)?<><TaskJourney steps={item.kind==='skill'?['核对输入','整理任务说明']:(item.steps.length?item.steps:['核对输入','整理任务说明'])} completed={message.type==='completed'} autoRun={message.type==='running'} runtime={message.runtime} onRuntimeChange={runtime=>{const current=latest.current;if(current.messages.find(x=>x.id===message.id)?.type!=='running')return;update({messages:current.messages.map(x=>x.id===message.id?{...x,runtime}:x)});}} onComplete={()=>finish(message,item)}/>{message.type==='completed'&&<><p>已将你的输入、材料名称与任务计划整理为可下载的说明文件。正式科研结果需在接通服务并实际执行后取得。</p><div className="sp-source-deliveries">{session.files.filter(f=>f.messageId===message.id).map(file=><DeliveryCard key={file.id} file={file} delivery={delivery} onDownload={()=>download(file)}/>)}</div>{recommend()}</>}</>:null}</div>}</article>;})}</div></div><div className="sp-chat-composer-dock"><Composer chat draft={draft} onDraft={setDraft} model={session.model} onModel={model=>update({model})} ability={null} onAbility={()=>{}} space={session.space} spaces={spaces} attachments={attachments} onAttach={files=>setAttachments(current=>addComposerAttachments(current,files))} onRemove={id=>setAttachments(v=>v.filter(x=>x.id!==id))} onSend={send}/><p className="sp-preview-disclaimer">{onReplay ? '演示对话 · 使用示例数据' : '本地交互预览，不调用真实科研模型；附件仅保留名称'}</p></div></div>{fileOpen&&<aside className="sp-file-panel" id="conversation-files" aria-label="会话文件"><header><h2>会话文件</h2><IconButton label="关闭文件面板" onClick={()=>setFileOpen(false)}><X size={18}/></IconButton></header>{session.files.length?<div className="ds-chat-file-list">{session.files.map(file=><DeliveryCard key={file.id} file={file} delivery={delivery} onDownload={()=>download(file)}/>)}</div>:<div className="sp-file-empty"><SpaceEmptyIllustration/><strong>当前还没有文件</strong></div>}</aside>}</div>{share&&<Modal title="分享对话" onClose={()=>setShare(false)}><p className="ds-prose">本地预览未启用公开分享。你可以导出此会话的文字与附件名称，保留任务记录。</p><Button onClick={()=>downloadText(session.title+'.md','# '+session.title+'\n\n'+session.messages.map(x=>(x.role==='user'?'## 用户':'## 助手')+'\n\n'+(x.text||'本地任务配置与计划预览')).join('\n\n'))}>导出 Markdown</Button></Modal>}</div>;
}
