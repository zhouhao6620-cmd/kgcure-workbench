import { createPortal } from "react-dom";
import { createElement, useContext, useEffect, useId, useRef, useState } from "react";
import { ArrowUp, Award, BarChart3, Blocks, BookOpen, Check, ChevronDown, ChevronRight, FileText, Folder, Layers, Loader2, Paperclip, PenLine, Plus, Search, Share2, Star, Tag as TagIcon, Upload, Workflow, X, CircleCheck, Clock3, CircleAlert, CircleX, Info } from "lucide-react";
import { ArrowLeft, Code, Database, Files, Filter, FlaskConical, Image, LibraryBig, ListChecks, Network, Presentation, Settings2, Table2, Target } from "lucide-react";
import { AttachmentFileList, AttachmentSourceMenu } from "../design-system/ComposerAttachmentPicker.jsx";
import { ComposerSources } from "../design-system/composer-sources.js";
import { agentGlyph, evaluationAlertGlyph, evaluationShieldGlyph, exclusiveGlyph, pluginGlyph, skillGlyph } from "../design-system/capability-glyphs.js";
import { certifiedEvaluationLabel, hasEvaluationCertification, missingEvaluationLabel } from '../content/review-capabilities.js';
import '../design-system/evaluation-certification.css';
import deepseekIcons from "./deepseek-icons.json";
import { AGENTS, MODELS, SKILLS } from "./data.js";

export const cx = (...values) => values.filter(Boolean).join(" ");
const ICONS = { book: BookOpen, chart: BarChart3, pen: PenLine, file: FileText, award: Award, workflow: AgentGlyph };

export function AbilityIcon({ item, size = 20, vivid = false }) {
  const Icon = ICONS[item.icon] || Blocks;
  return <span className={cx("sp-ability-icon", "sp-tone-" + (vivid ? ({ statistics: "teal", writing: "violet", "paper-agent": "violet", "grant-review": "red" }[item.id] || item.tone) : item.tone))}><Icon size={size} strokeWidth={1.7} /></span>;
}

export function Button({ children, variant = "secondary", small = false, className, ...props }) {
  return <button type="button" className={cx("sp-button", "sp-button-" + variant, small && "sp-button-small", className)} {...props}>{children}</button>;
}

export function DeepSeekIcon({ name, size = 16 }) {
 const icon = deepseekIcons[name];
 return icon ? <svg width={size} height={size} viewBox={icon.viewBox} fill="none" aria-hidden="true">{icon.paths.map((path,i)=><path key={i} {...path}/>)}</svg> : null;
}
export function IconButton({ label, children, className, ...props }) {
 const kind = /收起导航|展开导航/.test(label) ? 'panel' : /搜索.*对话/.test(label) ? 'search' : /复制示例回复/.test(label) ? 'copy' : /分享.*对话/.test(label) ? 'share' : null;
 const text = label === '复制示例回复' ? '复制' : label === '分享示例对话' || label === '分享当前示例对话' ? '分享' : label;
 const tooltip = kind || /有帮助|重新生成/.test(label);
 const isShare = kind === 'share';
 const icon = isShare ? <Share2 size={16} aria-hidden="true"/> : kind ? <DeepSeekIcon name={kind}/> : children;
 return <button type="button" title={tooltip ? undefined : label} aria-label={label} data-tooltip={tooltip ? text : undefined} className={cx("sp-icon-button", tooltip && "sp-deepseek-action", isShare && "sp-share-action", className)} {...props}>{icon}</button>;
}

export function AttachmentChip({ name, onRemove }) {
 return <span className="sp-attachment">
  <FileText size={14} aria-hidden="true"/>
  <span title={name}>{name}</span>
  {onRemove && <IconButton label={"移除附件 " + name} onClick={onRemove}><X size={12} aria-hidden="true"/></IconButton>}
 </span>;
}

function CapabilityGlyph({ design, size = 20, ...props }) {
 return <svg width={size} height={size} viewBox={design.viewBox} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props} data-capability-glyph="" strokeWidth={design.strokeWidth}>
  {design.shapes.map(([tag, attributes], index) => createElement(tag, { ...attributes, key: index }))}
 </svg>;
}
export function SkillGlyph(props) { return <CapabilityGlyph design={skillGlyph} {...props}/>; }
export function AgentGlyph(props) { return <CapabilityGlyph design={agentGlyph} {...props}/>; }
export function PluginGlyph(props) { return <CapabilityGlyph design={pluginGlyph} {...props}/>; }
export function SkillBadge() { return <span className="sp-skill-badge"><SkillGlyph size={18}/><span>Skill</span></span>; }
export function Tag({ children, tone = "neutral", icon:Icon }) {
 if(children==='Skill')return <SkillBadge/>;
 return <span className={cx("sp-tag", "sp-tag-" + tone)}>{Icon&&<Icon size={14}/>}<span>{children}</span></span>;
}
function ExclusiveGlyph(props) { return <CapabilityGlyph design={exclusiveGlyph} {...props}/>; }
export function ExclusiveBadge() { return <span className="sp-tag sp-tag-violet sp-exclusive-badge"><ExclusiveGlyph size={14}/><span>专享</span></span>; }
export function NewBadge() { return <span className="sp-new-badge sp-tag-green">NEW</span>; }
export function CaseCategory({ children }) {
  return <span className="ds-case-category">
    <TagIcon size={12} strokeWidth={1.6} aria-hidden="true"/>
    <span>{children}</span>
  </span>;
}
export function StatusTag({ status, children }) {
 const states={success:['green',CircleCheck],processing:['blue',Loader2],warning:['amber',Clock3],error:['red',CircleX],info:['blue',Info],neutral:['neutral',CircleAlert]};
 const [tone,Icon]=states[status]||states.neutral;
 return <span className={cx('sp-tag','sp-tag-'+tone)}><Icon size={14} className={status==='processing'?'sp-spin':undefined}/><span>{children}</span></span>;
}
export function AgentBadge() {
 return <span className="sp-agent-badge"><AgentGlyph size={18}/><span>Agent</span></span>;
}

export function StarRating({ score }) {
 const rated=Number.isFinite(score);
 return <span className="sp-five-rating" aria-label={rated?`${score.toFixed(1)} / 5 星，示例评分`:'暂无评分'}><span className="sp-five-stars" aria-hidden="true">{Array.from({length:5},(_,i)=><span className="sp-rating-star" key={i}><Star size={14}/><span style={{width:`${rated?Math.max(0,Math.min(1,score-i))*100:0}%`}}><Star size={14}/></span></span>)}</span><b>{rated?score.toFixed(1):'待评'}</b></span>;
}

function EvaluationCardFooter({ item, id, compact }) {
  const certified = hasEvaluationCertification(item);
  const label = compact
    ? (certified ? '实测认证' : '未认证')
    : (certified ? certifiedEvaluationLabel : missingEvaluationLabel);
  return <span className="sp-gray-badges" data-compact={compact || undefined}>
    <span id={id} className="evaluation-certification" data-certification={certified ? 'skill' : 'missing'}>
      <CapabilityGlyph design={certified ? evaluationShieldGlyph : evaluationAlertGlyph} size={14}/>
      <span>{label}</span>
    </span>
    {!compact && item.demo && <span>演示</span>}
  </span>;
}

export function SkillCard({ item, context = "store", onDetail, onCall, preview, unavailable = false, onUnavailable }) {
 const certificationId = useId();
 const isChat=context==='chat';
 const isChatOrSpec=isChat||context==='spec';
 const showExclusive=!preview&&(item.exclusive||(item.previewExclusive&&(isChatOrSpec||(context==='channel'&&item.demo))));
 const showTypeBadge=!isChatOrSpec&&context!=='channel'&&!showExclusive;
 const actionLabel=preview?item.name+'，查看'+preview.name+'演示':isChat&&item.online?'使用 '+item.name:'查看 '+item.name+'详情';
 const onActivate=preview?.onOpen??(isChat&&item.online?onCall:onDetail);
 return <article className="sp-skill-card sp-capability-v2 sp-gray-capability ds-card-interaction" data-capability-id={item.id}><button type="button" className="sp-card-hit"
  data-unavailable={unavailable || undefined} disabled={unavailable && !onUnavailable} aria-describedby={certificationId}
  onClick={unavailable ? onUnavailable : () => onActivate(item)}
  aria-label={unavailable?item.name+'，暂无接入':actionLabel+(showExclusive?'，专享':'')}>
 <span className="sp-gray-top"><AbilityIcon item={item} size={24} vivid/><span className="sp-gray-heading"><strong title={item.name}>{item.name}</strong><StarRating score={item.score}/></span>{showExclusive&&<ExclusiveBadge/>}</span>
 <span className="sp-card-description" title={item.description}>{item.description}</span>
 {showTypeBadge&&<SkillBadge/>}<span className="sp-gray-bottom"><EvaluationCardFooter item={item} id={certificationId} compact={context === "channel"}/>{unavailable?<span className="sp-card-unavailable">暂无接入</span>:<span className="sp-gray-action ds-card-interaction-arrow" aria-hidden="true"><ArrowUp size={16}/></span>}</span>
 </button></article>;
}
const agentAbilityIcons = {
 book: BookOpen, chart: BarChart3, checklist: ListChecks, code: Code, database: Database,
 file: FileText, files: Files, filter: Filter, flask: FlaskConical, image: Image,
 layers: Layers, network: Network, presentation: Presentation, search: Search, settings: Settings2,
 table: Table2, target: Target, workflow: Workflow,
};

export function AgentCard({ item, context = "store", onDetail, onCall, preview, unavailable = false, onUnavailable }) {
 const isChat=context==='chat';
 const cardId = useId();
 const abilitiesId = cardId + '-abilities';
 const summaryId = cardId + '-summary';
 const coreAbilities = item.coreAbilities?.slice(0, 4) ?? [];
 const abilityCount = item.steps?.length || coreAbilities.length;
 const preparationCount = item.preparationCount ?? (item.fields?.length || null);
 const estimatedMinutes = item.estimatedMinutes;
 const descriptionIds = coreAbilities.length ? `${abilitiesId} ${summaryId}` : summaryId;
 const showExclusive = !preview && item.exclusive;
 const actionLabel = preview ? item.name+'，查看'+preview.name+'演示' : isChat ? '启动 '+item.name : '查看 '+item.name+'详情';
 const onActivate = preview?.onOpen ?? (isChat ? onCall : onDetail);
 return <article className="sp-agent-card sp-capability-v2 sp-gray-capability ds-card-interaction" data-capability-id={item.id}><button type="button" className="sp-card-hit"
  data-unavailable={unavailable || undefined} disabled={unavailable && !onUnavailable}
  onClick={unavailable ? onUnavailable : () => onActivate(item)}
  aria-label={unavailable?item.name+'，暂无接入':actionLabel + (showExclusive ? '，专享' : '')}
  aria-describedby={descriptionIds}>
 <span className="sp-gray-top">
  <span className="sp-agent-card-icon" aria-hidden="true"><AgentGlyph size={24}/></span>
  <span className="sp-gray-heading">
   <strong title={item.name}>{item.name}</strong>
   <small>
    <span className="sp-agent-category" title={item.category}>{item.category}</span>
    {abilityCount > 0 && <span className="sp-agent-ability-count">{abilityCount}大能力</span>}
   </small>
  </span>
  {showExclusive && <ExclusiveBadge/>}
 </span>
 <span className="sp-card-description" title={item.description}>{item.description}</span>
 {coreAbilities.length > 0 && <span className="sp-agent-abilities" id={abilitiesId}>
  {coreAbilities.map(([icon, label]) => {
   const Icon = agentAbilityIcons[icon];
   return <span className="sp-agent-ability" key={label}>
    <Icon size={16} strokeWidth={1.6} aria-hidden="true"/>
    <span className="sp-agent-ability-label" title={label}>{label}</span>
   </span>;
  })}
 </span>}
 <span className="sp-agent-summary" id={summaryId}>
  <span className="sp-agent-metric" title={preparationCount ? undefined : '准备项数未标注'}>
   <ListChecks size={14} strokeWidth={1.6} aria-hidden="true"/>
   <span>准备{item.examples ? '' : ' '}<b>{preparationCount ? `${preparationCount}${item.examples ? '' : ' '}项` : '—'}</b></span>
  </span>
  {(!item.examples || estimatedMinutes) && <span className="sp-agent-metric" title={estimatedMinutes ? undefined : '预估耗时未标注'}>
   <Clock3 size={14} strokeWidth={1.6} aria-hidden="true"/>
   <span>耗时 <b>{estimatedMinutes ? `约 ${estimatedMinutes} 分钟` : '—'}</b></span>
  </span>}
  {unavailable
   ? <span className="sp-card-unavailable">暂无接入</span>
   : <span className="sp-gray-action sp-agent-open ds-card-interaction-arrow" aria-hidden="true"><ArrowUp size={16}/></span>}
 </span>
 </button></article>;
}

export function SpaceDirectoryOptions({ spaces, value, selectedFolder, caption, libraryLabel, librarySelected, onPick, onNew }) {
  const [directoryId, setDirectoryId] = useState(null);
  const directory = spaces.find(item => item.id === directoryId);
  if (directory) return <>
    <header className="sp-picker-directory-header">
      <button type="button" role="menuitem" aria-label="返回空间列表" onClick={() => setDirectoryId(null)} autoFocus>
        <ArrowLeft size={16} strokeWidth={1.7} aria-hidden="true"/>
      </button>
      <strong title={directory.name}>{directory.name}</strong>
    </header>
    <div className="sp-space-directory-list">
      {directory.folders.map(folder => {
        const checked = value === directory.id && selectedFolder === folder.id;
        return <button type="button" className="sp-space-directory-option" role="menuitemradio"
          key={folder.id} aria-checked={checked} onClick={() => onPick(directory.id, folder.id)}>
          <Folder size={17} strokeWidth={1.7} aria-hidden="true"/><span>{folder.name}</span>{checked && <Check className="sp-space-check" size={15} aria-hidden="true"/>}
        </button>;
      })}
    </div>
    <div className="sp-space-directory-divider" role="separator"/>
    <button type="button" className="sp-space-directory-option" role="menuitemradio"
      aria-checked={value === directory.id && !selectedFolder} onClick={() => onPick(directory.id, null)}>
      <Folder size={17} strokeWidth={1.7} aria-hidden="true"/><span>空间根目录</span>
      {value === directory.id && !selectedFolder && <Check className="sp-space-check" size={15} aria-hidden="true"/>}
    </button>
  </>;

  return <>
    <p className="sp-space-directory-caption">{caption}</p>
    <div className="sp-space-directory-list">
      {libraryLabel && <button type="button" className="sp-space-directory-option" role="menuitemradio"
        aria-checked={Boolean(librarySelected)} onClick={() => onPick(null, null)}>
        <LibraryBig size={17} strokeWidth={1.7} aria-hidden="true"/><span>{libraryLabel}</span>
        {librarySelected && <Check className="sp-space-check" size={15} aria-hidden="true"/>}
      </button>}
      {spaces.map(item => {
        const hasFolders = Boolean(item.folders?.length);
        return <button type="button" className="sp-space-directory-option" role={hasFolders ? "menuitem" : "menuitemradio"}
          aria-checked={hasFolders ? undefined : value === item.id} key={item.id}
          onClick={() => hasFolders ? setDirectoryId(item.id) : onPick(item.id, null)}>
          <Folder size={17} strokeWidth={1.7} aria-hidden="true"/><span>{item.name}</span>
          {value === item.id && <Check className="sp-space-check" size={15} aria-hidden="true"/>}
          {hasFolders && <ChevronRight size={14} aria-hidden="true"/>}
        </button>;
      })}
    </div>
    {onNew && <>
      <div className="sp-space-directory-divider" role="separator" aria-hidden="true"/>
      <button type="button" className="sp-space-directory-option is-new" role="menuitem" onClick={onNew}>
        <Plus size={15} aria-hidden="true"/><span>新建科研空间</span>
      </button>
    </>}
  </>;
}

export function Composer({ chat = false, draft, onDraft, model, onModel, ability, onAbility, space, spaceFolder, spaces, onSpace, attachments, onAttach, onRemove, onSend, sendDisabled = false, allowEmptySend = false, onViewAll, onNewSpace, annotate = false, placeholder, inputLabel, showCapabilities = true, showSpace = true, configuration, skills = SKILLS, agents = AGENTS }) {
  const sources = useContext(ComposerSources);
  const availableSpaces = spaces ?? sources?.spaces ?? [];
  const selectedSpace = availableSpaces.find(item => item.id === space);
  const selectedFolder = selectedSpace?.folders?.find(item => item.id === spaceFolder);
  const [pickedLibrary, setPickedLibrary] = useState(false);
  const directoryName = [selectedSpace?.name, selectedFolder?.name].filter(Boolean).join(" - ") ||
    (pickedLibrary ? "我的文件库" : "选择科研空间");
  const DirectoryIcon = !selectedSpace && pickedLibrary ? LibraryBig : Folder;
  const [open, setOpen] = useState(null);
  const [attachmentSource, setAttachmentSource] = useState(null);
  const [capabilityQuery, setCapabilityQuery] = useState("");
  const [menuPosition, setMenuPosition] = useState({});
  const triggerRef = useRef(null);
  const wrapper = useRef(null);
  const input = useRef(null);
  const fileInput = useRef(null);
  useEffect(() => {
    const el = input.current;
    if (!el) return;
    const base = chat ? 60 : 112;
    el.style.height = base + "px";
    el.style.height = Math.min(220, Math.max(base, el.scrollHeight)) + "px";
  }, [draft, chat]);
  useEffect(() => {
    function pointer(event) { if (!wrapper.current?.contains(event.target)) setOpen(null); }
    function key(event) {
      if (event.key !== "Escape" || !wrapper.current?.contains(document.activeElement)) return;
      if (triggerRef.current?.getAttribute("aria-expanded") === "true") triggerRef.current.focus();
      setOpen(null);
    }
    document.addEventListener("pointerdown", pointer);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", pointer); document.removeEventListener("keydown", key); };
  }, []);
  function positionMenu(name, trigger) {
    if (!trigger) return;
    const r = trigger.getBoundingClientRect();
    const viewport = window.visualViewport;
    const vw = viewport?.width || window.innerWidth;
    const vh = (viewport?.height || window.innerHeight) + (viewport?.offsetTop || 0);
    const width = Math.min(({ model: 300, attachment: 170, space: 260 })[name] ?? 360, vw - 24);
    const preferredLeft = name === "model" ? r.right - width : r.left;
    const left = Math.max(12, Math.min(vw - width - 12, preferredLeft));
    const below = vh - r.bottom - 16;
    const above = r.top - (viewport?.offsetTop || 0) - 16;
    const flip = chat || ((name === "attachment" || name === "space") && below < 180 && above > below);
    setMenuPosition({ position: "fixed", left, right: "auto", width, top: flip ? "auto" : r.bottom + 8, bottom: flip ? window.innerHeight - r.top + 8 : "auto", maxHeight: Math.max(48, Math.min(360, flip ? above : below)) });
  }
  function toggle(name, trigger) {
    if (open === name) { setOpen(null); return; }
    triggerRef.current = trigger;
    setCapabilityQuery("");
    positionMenu(name, trigger);
    setOpen(name);
  }
  useEffect(() => {
    if (!open) return;
    const place = () => positionMenu(open, triggerRef.current);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    window.visualViewport?.addEventListener("resize", place);
    return () => { window.removeEventListener("resize", place); window.removeEventListener("scroll", place, true); window.visualViewport?.removeEventListener("resize", place); };
  }, [open, chat]);
  const selectedModel = MODELS.find(item => item.id === model) || MODELS[0];
  const cannotSend = sendDisabled || (!allowEmptySend && !draft.trim() && !attachments.length);
  function send(event) { event.preventDefault(); if (cannotSend) return; setOpen(null); onSend(); }
  function chooseCapability(item, target) {
    const anchor = target.closest(".sp-picker-anchor");
    const accepted = onAbility(item);
    setOpen(null);
    if (accepted !== false) requestAnimationFrame(() => anchor?.querySelector("button")?.focus());
  }
  function capabilityPicker(kind) {
    const isSkill = kind === "skill";
    const typeLabel = isSkill ? "Skill" : "Agent";
    const label = `科研 ${typeLabel}`;
    const items = isSkill ? skills : agents;
    const filtered = items.filter(item => (item.name + item.description).toLowerCase().includes(capabilityQuery.trim().toLowerCase()));
    const selected = ability?.kind === kind;
    const switching = Boolean(ability && !selected);
    const Icon = isSkill ? SkillGlyph : AgentGlyph;
    return <div className="sp-picker-anchor">
      {selected ? <div className="sp-tool-select is-selected">
        <Icon size={15}/>
        <span className="sp-ability-select-label" title={ability.name}>{ability.name}</span>
        <IconButton className="sp-capability-remove" label={`移除${label}：${ability.name}`} title={`移除${label}`}
          onClick={event => chooseCapability(null, event.currentTarget)}><X size={14} aria-hidden="true"/></IconButton>
      </div> : <button type="button" className="sp-tool-select" aria-label={`选择${label}`} aria-expanded={open === kind}
        aria-haspopup="menu" title={switching ? `切换到${label}` : undefined}
        onClick={event => { if (switching) onAbility(null); toggle(kind, event.currentTarget); }}>
        <Icon size={15}/><span className="sp-ability-select-label"><span className="sp-label-prefix">科研 </span>{typeLabel}</span><ChevronDown size={12}/>
      </button>}
      {!selected && open === kind && <div className="sp-popover sp-capability-picker" style={menuPosition} aria-label={`${label} 选择面板`}>
        <label className="sp-capability-search sp-capability-query">
          <Search size={16}/>
          <input autoFocus value={capabilityQuery} onChange={event => setCapabilityQuery(event.target.value)}
            aria-label={`搜索${label}`} placeholder={`搜索${label}`} onKeyDown={event => {
              if (event.key === "Enter") {
                event.preventDefault();
                const first = filtered.find(item => item.online);
                if (first) chooseCapability(first, event.currentTarget);
              } else if (event.key === "ArrowDown") {
                event.preventDefault();
                event.currentTarget.closest(".sp-capability-picker")?.querySelector("button[role=menuitemradio]:not(:disabled)")?.focus();
              }
            }}/>
          {capabilityQuery && <IconButton label="清空能力搜索" onClick={() => setCapabilityQuery("")}><X size={13}/></IconButton>}
        </label>
        <div className="sp-capability-results" role="menu">
          {filtered.length ? filtered.map(item => <button type="button" role="menuitemradio" aria-checked={false}
            disabled={!item.online} className="sp-menu-choice sp-capability-option" key={item.id}
            onClick={event => chooseCapability(item, event.currentTarget)}>
            <span className="sp-capability-kind-icon"><Icon size={19}/></span>
            <span><span className="sp-agent-title"><strong>{item.name}</strong>
              {(item.exclusive || (isSkill && (item.previewExclusive || item.previewPickerExclusive))) && <ExclusiveBadge/>}
            </span><small>{item.online ? item.description : "尚未上线，暂不可调用"}</small></span>
          </button>) : <p className="sp-picker-empty">没有匹配的 {typeLabel}</p>}
        </div>
        <button type="button" className="sp-capability-view-all" onClick={() => { setOpen(null); onViewAll?.(kind); }}>
          {isSkill ? "查看全部 Skill" : "查看全部Agent"}
        </button>
      </div>}
    </div>;
  }
  function closeAttachmentDialog() {
    setAttachmentSource(null);
    triggerRef.current?.focus();
  }
  return <div className={cx("sp-compose-block", chat ? "sp-compose-chat" : "sp-compose-home", annotate && "sp-measured")} ref={wrapper} data-measure={chat ? "输入框 776 × 124px" : "首页输入框 776 × 176px"}>
    <form className="sp-composer" onSubmit={send} aria-label={chat ? "对话输入框" : "创建任务输入框"}>
      <textarea ref={input} value={draft} onChange={event => onDraft(event.target.value)} rows={2} aria-label={inputLabel || (chat ? "继续对话" : "输入科研问题")} placeholder={placeholder || (chat ? "继续描述你的问题，或补充研究材料…" : "描述你的科研问题，或上传已有的研究资料…")} onKeyDown={event => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form.requestSubmit(); } }} />
      {attachments.length > 0 && <div className="sp-attachments">{attachments.map(file => <AttachmentChip key={file.id} name={file.name} onRemove={() => onRemove(file.id)} />)}</div>}
      {configuration}
      <div className="sp-composer-tools"><div className="sp-composer-left"><div className="sp-picker-anchor">
        <IconButton label="添加附件" className="sp-attachment-icon" aria-haspopup="menu" aria-expanded={open === "attachment"}
          onClick={event => toggle("attachment", event.currentTarget)}><Paperclip size={19} /></IconButton>
        {open === "attachment" && <AttachmentSourceMenu style={menuPosition}
          onLocal={() => { setOpen(null); triggerRef.current?.focus(); fileInput.current?.click(); }}
          onBrowse={source => { setOpen(null); setAttachmentSource(source); }}/>}
      </div><input className="sp-visually-hidden" tabIndex={-1} type="file" ref={fileInput} multiple aria-label="选择本地附件" onChange={event => { onAttach(Array.from(event.target.files || [])); event.target.value = ""; }} />{!chat && showCapabilities && <>{capabilityPicker("skill")}{capabilityPicker("agent")}</>}</div><div className="sp-composer-right"><div className="sp-picker-anchor"><button type="button" className="sp-model-select" aria-label="选择模型" aria-expanded={open === "model"} aria-haspopup="menu" onClick={event => toggle("model", event.currentTarget)}><span><span className="sp-model-brand">Shuyu </span>{selectedModel.name.replace("Shuyu ", "")}</span><ChevronDown size={12} /></button>{open === "model" && <div className="sp-popover sp-model-picker" style={menuPosition} role="menu" aria-label="选择模型"><div className="sp-menu-caption">选择模型</div>{MODELS.map(item => <button type="button" key={item.id} className="sp-menu-choice" role="menuitemradio" aria-checked={model === item.id} onClick={() => { onModel(item.id); setOpen(null); }}><span><strong>{item.name}</strong><small>{item.description}</small></span>{model === item.id && <Check size={16} />}</button>)}</div>}</div><button type="submit" className="sp-send" aria-label="发送消息" disabled={cannotSend}><ArrowUp size={21} strokeWidth={2} /></button></div></div>
    </form>
    {!chat && showSpace && <div className="sp-space-strip"><div className="sp-picker-anchor"><button type="button" className="sp-space-select" aria-label="选择任务归属空间" title={directoryName} aria-expanded={open === "space"} aria-haspopup="menu" onClick={event => toggle("space", event.currentTarget)}><DirectoryIcon size={16} strokeWidth={1.7} aria-hidden="true"/><span>{directoryName}</span><ChevronDown size={12} /></button>{open === "space" && <div className="sp-popover sp-space-picker" style={menuPosition} role="menu" aria-label="任务归属空间"><SpaceDirectoryOptions spaces={availableSpaces} value={space} selectedFolder={spaceFolder} caption="请选择空间目录"
        libraryLabel="默认到文件库" librarySelected={!selectedSpace}
        onPick={(id, folderId) => { setPickedLibrary(id === null); onSpace(id, folderId); setOpen(null); triggerRef.current?.focus(); }}
        onNew={onNewSpace && (() => { setOpen(null); onNewSpace(); })}/></div>}</div></div>}
    {attachmentSource && createPortal(
      <Modal title={attachmentSource === "library" ? "从我的文件库添加" : "从我的科研空间添加"}
        onClose={closeAttachmentDialog} wide placement="search">
        <AttachmentFileList source={attachmentSource} library={sources?.library ?? []}
          spaces={sources?.spaces ?? availableSpaces} filesBySpace={sources?.filesBySpace ?? {}}
          onSelect={file => { onAttach([file]); closeAttachmentDialog(); }}/>
      </Modal>,
      wrapper.current.closest(".sp-design-app") || document.body
    )}
  </div>;
}

export function Modal({ title, children, onClose, wide = false, footer, placement = "center", className }) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement;
    const candidates = () => Array.from(ref.current?.querySelectorAll('button:not([disabled]), input, textarea, select, a[href], [tabindex="0"]') || []);
    (ref.current?.querySelector("input,textarea") || candidates()[0])?.focus();
    function key(event) {
      if (event.key === "Escape") { event.preventDefault(); closeRef.current(); }
      if (event.key === "Tab") {
        const items = candidates();
        if (!items.length) return;
        if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items.at(-1)?.focus(); }
        else if (!event.shiftKey && document.activeElement === items.at(-1)) { event.preventDefault(); items[0]?.focus(); }
      }
    }
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("keydown", key); if (previous?.isConnected) previous.focus(); };
  }, []);
  return <div className={cx("sp-modal-backdrop", placement === "search" && "sp-search-backdrop")} onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}><section ref={ref} className={cx("sp-modal", wide && "sp-modal-wide", className)} role="dialog" aria-modal="true" aria-label={title}><header className="sp-modal-header"><h2>{title}</h2><IconButton label="关闭弹窗" onClick={onClose}><X size={18} /></IconButton></header><div className="sp-modal-body">{children}</div>{footer && <footer className="sp-modal-footer">{footer}</footer>}</section></div>;
}

export function ApprovalEmptyIllustration() {
  return <svg className="sp-empty-art" viewBox="0 0 108 108" fill="none" aria-hidden="true" shapeRendering="geometricPrecision">
    <path d="M55 24h17l16 16v40a8 8 0 0 1-8 8H55V24Z" fill="#F2F5F9" stroke="#B7C1CE" strokeWidth="2.4" strokeLinejoin="round"/>
    <path d="M72 24v10a6 6 0 0 0 6 6h10" fill="#F8FAFC" stroke="#B7C1CE" strokeWidth="2.4" strokeLinejoin="round"/>
    <rect x="16" y="25" width="58" height="68" rx="11" fill="#FAFBFD" stroke="#9DAABB" strokeWidth="2.6"/>
    <rect x="34" y="16" width="23" height="13" rx="6" fill="#F8FAFC" stroke="#9DAABB" strokeWidth="2.4"/>
    <path d="m36 60 10 10 19-22" stroke="#8494A8" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

export function RecordEmptyIllustration() {
  return <svg className="sp-empty-art" viewBox="0 0 108 108" fill="none" aria-hidden="true" shapeRendering="geometricPrecision">
    <path d="M19 28c0-6.6 5.4-12 12-12h32l20 20v44c0 6.6-5.4 12-12 12H31c-6.6 0-12-5.4-12-12V28Z" fill="#FAFBFD" stroke="#9DAABB" strokeWidth="2.6" strokeLinejoin="round"/>
    <path d="M63 16v13c0 3.9 3.1 7 7 7h13" fill="#F2F5F9" stroke="#B7C1CE" strokeWidth="2.4" strokeLinejoin="round"/>
    <path d="M32 31h19M32 40h13" stroke="#CDD5DF" strokeWidth="2.2" strokeLinecap="round"/>
    <circle cx="52" cy="61" r="17" fill="#F8FAFC" stroke="#8F9FB2" strokeWidth="2.8"/>
    <path d="M52 50v12l8 5" stroke="#8F9FB2" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

export function SearchEmptyIllustration() {
  return <svg className="sp-empty-art" viewBox="0 0 108 108" fill="none" aria-hidden="true" shapeRendering="geometricPrecision">
    <path d="M18 28c0-6.6 5.4-12 12-12h31l20 20v44c0 6.6-5.4 12-12 12H30c-6.6 0-12-5.4-12-12V28Z" fill="#FAFBFD" stroke="#9DAABB" strokeWidth="2.6" strokeLinejoin="round"/>
    <path d="M61 16v13c0 3.9 3.1 7 7 7h13" fill="#F2F5F9" stroke="#B7C1CE" strokeWidth="2.4" strokeLinejoin="round"/>
    <path d="M31 31h16M31 40h12M31 76h27" stroke="#CDD5DF" strokeWidth="2.2" strokeLinecap="round"/>
    <circle cx="46" cy="54" r="17" fill="#F8FAFC" stroke="#8B9BAF" strokeWidth="3"/>
    <path d="m58 66 13 13" stroke="#8B9BAF" strokeWidth="3.2" strokeLinecap="round"/>
  </svg>;
}

export function TrashEmptyIllustration() {
  return <svg className="sp-empty-art" viewBox="0 0 108 108" fill="none" aria-hidden="true" shapeRendering="geometricPrecision">
    <path d="M31 35h46l-4 49c-.5 6.1-5.6 10.8-11.7 10.8H46.7C40.6 94.8 35.5 90.1 35 84L31 35Z" fill="#FAFBFD" stroke="#9DAABB" strokeWidth="2.6" strokeLinejoin="round"/>
    <rect x="23" y="25" width="62" height="13" rx="6.5" fill="#F4F7FA" stroke="#9DAABB" strokeWidth="2.6"/>
    <path d="M43 19h22" stroke="#9DAABB" strokeWidth="2.8" strokeLinecap="round"/>
    <path d="M44 43v39M64 43v39" stroke="#D2DAE3" strokeWidth="2.2" strokeLinecap="round"/>
  </svg>;
}

export function SpaceEmptyIllustration() {
  return <svg className="sp-empty-art" viewBox="0 0 108 108" fill="none" aria-hidden="true" shapeRendering="geometricPrecision">
    <path d="M14 35c0-7.7 6.3-14 14-14h18l9 10h25c7.7 0 14 6.3 14 14v35c0 7.7-6.3 14-14 14H28c-7.7 0-14-6.3-14-14V35Z" fill="#F8FAFD" stroke="#9DAABB" strokeWidth="2.6" strokeLinejoin="round"/>
    <path d="M14 48h80" stroke="#AAB7C6" strokeWidth="2.2" strokeLinecap="round"/>
    <rect x="34" y="38" width="40" height="38" rx="6" fill="#FFFFFF" stroke="#BEC9D5" strokeWidth="2.2"/>
    <path d="M43 51h22M43 60h16" stroke="#C6D0DC" strokeWidth="2.2" strokeLinecap="round"/>
   </svg>;
}

export function DocumentEmptyIllustration() {
  return <RecordEmptyIllustration/>;
}

export function EmptyState({ children = "没有找到相关内容", icon: Icon = SearchEmptyIllustration, description = "试试其他关键词，或清除当前筛选。", onReset, action, className }) {
  return <div className={cx("sp-empty", className)} role="status">
    <span className="sp-empty-visual" aria-hidden="true">
      <Icon className="sp-empty-icon" size={52} strokeWidth={1.35}/>
    </span>
    <h3>{children}</h3>
    {description && <p>{description}</p>}
    {action ?? (onReset && <Button onClick={onReset}>清除筛选</Button>)}
  </div>;
}

export function AgentParameters({ item, initialTopic, onRun, locked = false }) {
  const [topic,setTopic]=useState(initialTopic || "");
  const [population,setPopulation]=useState("成人患者");
  const [comparison,setComparison]=useState("GLP-1 受体激动剂 vs 常规治疗");
  const [outcome,setOutcome]=useState("主要心血管不良事件、全因死亡");
  const [range,setRange]=useState("近 5 年");
  const [material,setMaterial]=useState("");
  const [error,setError]=useState(false);
  const filled=[topic,population,comparison,outcome].filter(x=>x.trim()).length;
  return <form className="sp-agent-parameters sp-agent-config sp-refined-config" onSubmit={event=>{event.preventDefault();if(locked)return;if(filled<4){setError(true);return;}setError(false);onRun(topic.trim(),["研究对象："+population,"干预与对照："+comparison,"主要结局："+outcome,"文献范围："+range,material&&"资料名称："+material].filter(Boolean).join("；"));}} noValidate>
    <header className="sp-refined-config-head"><div><div className="sp-refined-config-title"><strong>输入配置</strong></div><p>核对研究范围与输入材料，带 * 的为必填项</p></div><StatusTag status={locked?"success":"warning"}>{locked?"已确认":"待确认"}</StatusTag></header>
    <label className="sp-field"><span>研究问题 <span className="sp-required">*</span></span><textarea disabled={locked} aria-label="Agent 研究问题" value={topic} onChange={e=>setTopic(e.target.value)} rows={2} aria-invalid={error&&!topic.trim()}/></label>
    <div className="sp-agent-config-grid"><label className="sp-field"><span>研究对象 <span className="sp-required">*</span></span><input disabled={locked} aria-label="Agent 研究对象" value={population} onChange={e=>setPopulation(e.target.value)} aria-invalid={error&&!population.trim()}/></label><label className="sp-field"><span>干预与对照 <span className="sp-required">*</span></span><input disabled={locked} aria-label="Agent 干预与对照" value={comparison} onChange={e=>setComparison(e.target.value)} aria-invalid={error&&!comparison.trim()}/></label></div>
    <div className="sp-agent-config-grid"><label className="sp-field"><span>主要结局 <span className="sp-required">*</span></span><input disabled={locked} aria-label="Agent 主要结局" value={outcome} onChange={e=>setOutcome(e.target.value)} aria-invalid={error&&!outcome.trim()}/></label><label className="sp-field"><span>文献范围</span><select disabled={locked} aria-label="Agent 文献范围" value={range} onChange={e=>setRange(e.target.value)}><option>近 5 年</option><option>近 10 年</option><option>不限时间</option></select></label></div>
    <p className="sp-config-field-hint">以上为系统建议，请按实际研究问题核对。</p>
    <div className="sp-config-material-label">研究资料 <span>可选</span></div>
    {material ? <div className="sp-attachments sp-config-attachments"><AttachmentChip name={material} onRemove={locked ? undefined : () => setMaterial("")} /></div> : <label className="sp-config-upload"><Upload size={20}/><span>上传文件</span><input disabled={locked} type="file" aria-label="Agent 研究资料" onChange={e=>setMaterial(e.target.files[0]?.name || "")}/></label>}

    {error&&<p className="sp-field-error" role="alert">请补齐研究问题、研究对象、干预与对照和主要结局。</p>}
    <footer className="sp-parameter-foot"><button type="submit" disabled={locked} className="sp-button sp-button-primary">{locked?"配置已确认":"确认配置并继续"}</button><span>已填写 {filled} / 4 项必填信息</span></footer>
  </form>;
}

export function LoadingButton({ onComplete }) {
  const [loading, setLoading] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return <Button variant="primary" disabled={loading} aria-busy={loading} onClick={() => { setLoading(true); timer.current = window.setTimeout(() => { setLoading(false); onComplete(); }, 800); }}>{loading ? <><Loader2 size={15} className="sp-spin" />处理中</> : "主要按钮"}</Button>;
}
