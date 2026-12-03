import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Activity, ArrowUpRight, BookOpen, ChevronDown, Circle, ClipboardCheck, Copy, FileText, FolderOpen, ListChecks, ListTodo, Menu, MessageSquare, Orbit, RotateCcw, Search, X } from 'lucide-react';
import { AgentCard, AgentGlyph, Composer, IconButton, SkillCard, SkillGlyph, SpaceEmptyIllustration } from '../design-preview/components.jsx';
import { AgentIdentity, DeliveryCard, FilePanelToggle, TaskChainNode, TaskStepMarker, TaskTrack, ThinkingSummary, taskStepLabels } from '../design-preview/ConversationPatterns.jsx';
import { downloadWord } from '../design-preview/word-file.js';
import { ConversationPrompt, FollowUpQuestions } from '../design-system/ConversationPrompt.jsx';
import { RecommendationHeading } from '../design-system/RecommendationHeading.jsx';
import { SourceConfiguration, configurationFields } from '../design-system/ResearchConversation.jsx';
import { PageBackButton } from '../design-system/SecondaryPageShell.jsx';
import { addComposerAttachments } from '../design-system/composer-sources.js';
import { capabilityById, downloadText } from '../content/catalog.js';
import { capabilityDemos } from '../content/capability-demos.js';
import { conversationScenes, demoConfiguration, demoWork, followUps, freeCheckpoints, freeSteps, intentOptions, recommendedAgents, recommendedSkills } from '../content/conversation-demo-scenes.js';
import { evidenceCaseUrl, evidenceThinking, freeOverview, freeThinking } from '../content/conversation-evidence-replay.js';
import './conversation-demos.css';

const sceneIcons = { free: MessageSquare, skill: SkillGlyph, agent: AgentGlyph };
const thinkingDuration = 7600;
const titleSegments = new Intl.Segmenter('zh-CN', { granularity: 'grapheme' });

function createTurn(reply, props) {
  return { id: crypto.randomUUID(), reply, ...props };
}

function initialTurn(scene, launch) {
  if (launch) {
    const item = capabilityById(launch.ability);
    const fields = configurationFields(item);
    const text = launch.text || capabilityDemos[item.id]?.request || fields[0].example || `请使用「${item.name}」演示一次科研任务。`;
    const values = Object.fromEntries(fields.map((field, index) => [index, index === 0 ? text : field.example || '']));
    return createTurn('config', { text, item, contextual: true, attachments: launch.attachments,
      config: { values, attachments: launch.attachments, language: '中文', mode: '深度' } });
  }
  const item = capabilityById(scene.ability);
  return createTurn(item ? 'config' : 'intent', {
    text: scene.prompt,
    item,
    caseReplay: Boolean(item),
    config: item ? demoConfiguration(item, undefined, true) : undefined,
  });
}

function UserMessage({ turn }) {
  const { item, text, attachments, confirmed } = turn;
  const Glyph = item ? sceneIcons[item.kind] : null;
  return <article className="sp-message sp-user-message" aria-label="我的消息">
    <div className="sp-user-bubble">
      {item && <span className="sp-message-capability"><Glyph size={14} aria-hidden="true"/>{item.name}</span>}
      {confirmed ? <p className="demo-receipt"><strong>我已确认任务配置。</strong>{' '}
        {confirmed.map(([label, value], index) => <span key={label}>
          {index > 0 && ' · '}{label}：{value.replace(/\s*\r?\n\s*/g, ' ')}
        </span>)}
      </p> : <p>{text}</p>}
      {Boolean(attachments?.length) && <div className="sp-message-files">{attachments.map(attachment =>
        <span key={attachment.id}><FileText size={14} aria-hidden="true"/>{attachment.name}</span>,
      )}</div>}
    </div>
  </article>;
}

function Thinking({ busy, duration, steps, visible }) {
  const [manualOpen, setManualOpen] = useState(null);
  const open = manualOpen ?? busy;
  return <ThinkingSummary icon={Orbit} expanded={open} onToggle={() => setManualOpen(!open)}
    label={busy ? '正在思考…' : '已思考'} duration={busy ? '' : `（用时 ${duration} 秒）`}>
    <ol className="demo-trace-list demo-thinking-steps" aria-label="思考摘要步骤">{steps.slice(0, visible).map(([title, detail, kind = 'note', links]) =>
      <TraceItem key={title} kind={kind} title={title} detail={detail} links={links}/>,
    )}</ol>
  </ThinkingSummary>;
}

function PreviewAnswer({ duration = thinkingDuration, steps, onReveal, children }) {
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(1);
  const content = useRef(null);
  useEffect(() => {
    const entries = steps.slice(1).map((_, index) => window.setTimeout(() => setVisible(index + 2), duration * (index + 1) / steps.length));
    const timer = window.setTimeout(() => setReady(true), duration);
    return () => [timer, ...entries].forEach(id => window.clearTimeout(id));
  }, [duration, steps.length]);
  useLayoutEffect(() => {
    if (ready) onReveal(content.current);
  }, [ready, onReveal]);

  return <>
    <Thinking key={ready ? 'ready' : 'thinking'} busy={!ready} duration={Math.round(duration / 1000)} steps={steps} visible={ready ? steps.length : visible}/>
    {ready && <div ref={content} className="demo-answer">{children}</div>}
  </>;
}

function TodoPanel({ steps, stage }) {
  return <details className="demo-todo" aria-label="输入框上方的待办事项">
    <summary>
      <ListTodo size={16} strokeWidth={1.7} aria-hidden="true"/>
      <span>待办事项</span>
      <small>已完成 {stage}/{steps.length}</small>
      <ChevronDown size={16} strokeWidth={1.7} aria-hidden="true"/>
    </summary>
    <ul>{steps.map(({ label }, index) => {
      const current = index === stage;
      const status = index < stage ? 'success' : current ? 'loading' : 'pending';
      return <li key={label} data-status={status} aria-current={current ? 'step' : undefined}>
        <TaskStepMarker status={status}/>
        <span>{label}</span>
        <small>{taskStepLabels[status]}</small>
      </li>;
    })}</ul>
  </details>;
}

function useRunSeconds(running) {
  const [seconds, setSeconds] = useState(0);
  const elapsed = useRef(0);
  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    const timer = window.setInterval(() => setSeconds(Math.floor((elapsed.current + performance.now() - start) / 1000)), 250);
    return () => {
      window.clearInterval(timer);
      elapsed.current += performance.now() - start;
    };
  }, [running]);
  return seconds;
}

function DemoRun({ steps, delay, checkpoints, agent = false, onProgress, onComplete }) {
  const [stage, setStage] = useState(0);
  const [expanded, setExpanded] = useState(true);
  const [extraEventsStage, setExtraEventsStage] = useState(-1);
  const done = stage === steps.length;
  const elapsed = useRunSeconds(!done);
  const report = useRef({ onProgress, onComplete });
  report.current = { onProgress, onComplete };

  useEffect(() => {
    if (agent) report.current.onProgress({ steps, stage, done });
    if (done) report.current.onComplete();
    if (done) return;
    const reveal = window.setTimeout(() => setExtraEventsStage(stage), delay / 2);
    const timer = window.setTimeout(() => setStage(value => value + 1), delay);
    return () => { window.clearTimeout(reveal); window.clearTimeout(timer); };
  }, [agent, delay, done, stage, steps]);

  const history = steps.slice(0, stage + 1).flatMap(({ label, summary, tool, result, events }, index) => {
    const entries = events ?? [[tool ? 'read' : 'note', tool || '更新任务说明', summary], ...(result ? [['check', '记录阶段产出', result]] : [])];
    return entries.slice(0, index < stage || extraEventsStage === stage ? entries.length : 1)
      .map(([kind, title, detail], eventIndex) => ({ id: `${label}-${eventIndex}`, kind, title, detail }));
  });
  const label = done ? '任务执行完成' : '任务执行中';
  const reachedCheckpoints = checkpoints.filter(item => item.after <= stage);

  return <section className="demo-execution" aria-label="执行过程">
    <header className="demo-execution-head">
      <button type="button" className="demo-execution-toggle" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        <ListTodo size={16} strokeWidth={1.7} aria-hidden="true"/>
        <span>{label}（共 {steps.length} 个步骤）</span>
        <ChevronDown size={15} aria-hidden="true"/>
      </button>
      <small>{done ? '用时 ' : ''}{elapsed} 秒</small>
    </header>
    {expanded && <div className="demo-execution-body">
      {agent ? <section className="sp-journey sp-source-journey sp-compact-track" aria-label="任务节点">
        <TaskTrack steps={steps.map(step => step.label)} stage={stage}/>
      </section> : <div className="demo-task-nodes" role="group" aria-label="任务节点">
        {steps.map(({ label: step }, index) => {
          const status = index < stage ? 'success' : index === stage ? 'loading' : 'pending';
          return <TaskChainNode key={step} label={step} nodeStatus={status} status={taskStepLabels[status]}/>;
        })}
      </div>}
      <TaskUpdates entries={history} running={!done}/>
      {reachedCheckpoints.length > 0 && <StageProgress checkpoints={reachedCheckpoints}/>}
    </div>}
  </section>;
}

const eventIcons = { read: BookOpen, search: Search, check: ClipboardCheck, file: FileText, folder: FolderOpen, note: Circle };

function TraceItem({ kind, title, detail, links, current }) {
  const Icon = eventIcons[kind];
  return <li className={`demo-trace-item${kind === 'note' ? ' is-note' : ''}${current ? ' is-current' : ''}`}>
    <span className="demo-trace-icon"><Icon size={kind === 'note' ? 5 : 15} fill={kind === 'note' ? 'currentColor' : 'none'} strokeWidth={1.7} aria-hidden="true"/></span>
    <div>
      {kind !== 'note' && <strong>{title}</strong>}
      {[].concat(detail).map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      {links && <div className="demo-trace-links">{links.map(([name, href]) =>
        <a key={href} href={href} target="_blank" rel="noreferrer">{name}<ArrowUpRight size={12} aria-hidden="true"/></a>,
      )}</div>}
    </div>
  </li>;
}

function TaskUpdates({ entries, running }) {
  const list = useRef(null);
  const follow = useRef(true);
  useLayoutEffect(() => {
    if (follow.current) list.current.scrollTop = list.current.scrollHeight;
  }, [entries.length]);
  return <section className="demo-task-updates" aria-label="科研任务动态">
    <h4><Activity size={16} strokeWidth={1.7} aria-hidden="true"/>科研任务动态</h4>
    <ol className="demo-trace-list" ref={list} tabIndex={0} onScroll={event => {
      const element = event.currentTarget;
      follow.current = element.scrollHeight - element.clientHeight - element.scrollTop < 30;
    }}>{entries.map(({ id, kind, title, detail }, index) =>
      <TraceItem key={id} kind={kind} title={title} detail={detail} current={running && index === entries.length - 1}/>,
    )}</ol>
  </section>;
}

function StageProgress({ checkpoints }) {
  const [open, setOpen] = useState(true);
  return <details className="demo-stage-progress" aria-label="阶段进展" open={open}
    onToggle={event => setOpen(event.currentTarget.open)}>
    <summary><ListChecks size={16} strokeWidth={1.7} aria-hidden="true"/>阶段进展<ChevronDown size={14} aria-hidden="true"/></summary>
    <ol className="demo-stage-copy" aria-live="polite" aria-relevant="additions">
      {checkpoints.map(checkpoint => <li key={checkpoint.after}>
        <h5>{checkpoint.title}</h5>
        <p>{checkpoint.summary}</p>
        <p>下一步：{checkpoint.next}</p>
      </li>)}
    </ol>
  </details>;
}

function Confirmation({ selected, onChoose }) {
  return <section className="demo-intent" aria-label="确认你的研究方向">
    <h2>确认你的研究方向</h2>
    <div className="ds-chat-prompts">
      {intentOptions.map(option => <ConversationPrompt key={option.title} title={option.title} description={option.description}
        outlined selected={selected?.title === option.title} disabled={Boolean(selected)} onChoose={() => onChoose(option)}/>)}
    </div>
  </section>;
}

function Recommendations({ onUse }) {
  return <>
    <section className="sp-recommendation-group">
      <RecommendationHeading kind="skill">推荐科研Skill，更好完成任务</RecommendationHeading>
      <div className="sp-recommendation-grid sp-three-skills">
        {recommendedSkills.map(item => <SkillCard key={item.id} item={item} context="chat" onCall={onUse}/>)}
      </div>
    </section>
    <section className="sp-recommendation-group">
      <RecommendationHeading kind="agent">科研目标&amp;背景材料准备充分的，推荐使用科研Agent</RecommendationHeading>
      <div className="sp-two-agents">
        {recommendedAgents.map(item => <AgentCard key={item.id} item={item} context="chat" onCall={onUse}/>)}
      </div>
    </section>
  </>;
}

function KeyPoints({ points }) {
  return <ul className="demo-points">{points.map(point => <li key={point}>{point}</li>)}</ul>;
}

const overviewIcons = [BookOpen, FileText, Copy];

function CapabilityOverview({ item }) {
  const intro = item.intro?.replace(/^业务场景介绍\s*|概括：/g, '');
  const steps = item.flow?.split(/\n\s*\n/).slice(2, 8) ?? [];
  return <section className="demo-capability-overview" aria-label="能力介绍">
    {intro && intro.split(/\n\s*\n/).map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    <ul>{overviewIcons.map((Icon, index) => {
      const title = steps[index * 2];
      return title && <li key={title}><Icon size={18} strokeWidth={1.7} aria-hidden="true"/>
        <strong>{title}</strong><span>{steps[index * 2 + 1]}</span>
      </li>;
    })}</ul>
  </section>;
}

function RichSections({ sections }) {
  return <div className="demo-rich-sections">{sections.map(section => <section key={section.title}>
    <h3>{section.title}</h3>
    {section.paragraphs?.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    {section.items && <ul>{section.items.map(([label, detail, reference]) => <li key={label}>
      <strong>{label}：</strong>{detail} {reference && <a className="demo-citation" href={reference.href} target="_blank" rel="noreferrer">{reference.label}</a>}
    </li>)}</ul>}
    {section.rows && <div className="demo-table-scroll"><table>
      <thead><tr>{section.columns.map(value => <th scope="col" key={value}>{value}</th>)}</tr></thead>
      <tbody>{section.rows.map(values => <tr key={values[0]}>{values.map((value, index) => <td key={section.columns[index]}>{value}</td>)}</tr>)}</tbody>
    </table></div>}
  </section>)}</div>;
}

function sectionMarkdown(section) {
  const { title, paragraphs = [], items = [], checklist = [], columns, rows } = section;
  const tableRow = cells => `| ${cells.join(' | ')} |`;
  const table = rows ? [tableRow(columns), tableRow(columns.map(() => '---')), ...rows.map(tableRow)].join('\n') : '';
  return [
    `## ${title}`, ...paragraphs,
    items.map(([label, detail, reference]) => `- **${label}**：${detail}${reference ? ` [${reference.label}](${reference.href})` : ''}`).join('\n'),
    checklist.map(detail => `- [ ] ${detail}`).join('\n'), table,
  ].filter(Boolean).join('\n\n');
}

function demoFiles(turn) {
  if (turn.work.artifacts) return turn.work.artifacts.map(({ name, type, description, sections, rows }, index) => {
    const content = rows ? '\ufeff' + rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\r\n') : [
      `# ${name.replace(/（演示）\.[^.]+$/, '')}`,
      '本文件基于指定循证案例制作，用于本地产品演示。检索记录为案例回放，系统综述方案为示例草案。',
      '## 本次提交的配置', ...turn.confirmed.map(([label, value]) => `- ${label}：${value}`),
      ...sections.map(sectionMarkdown), `## 来源\n${evidenceCaseUrl}`,
    ].join('\n\n');
    return { id: `${turn.id}-${index}`, name, type, description, content, structured: true };
  });
  const content = [turn.item.name, '演示文件 · 使用示例数据', turn.work.result, ...turn.work.points, '已确认的配置',
    ...turn.confirmed.map(([name, value]) => `${name}：${value}`),
    '执行步骤', ...turn.work.steps.map(({ label, summary }, index) => `${index + 1}. ${label}：${summary}`),
    '本文件用于本地交互演示，未执行实际文献检索或研究分析。',
  ].join('\n\n');
  return turn.work.files.map((name, index) => ({
    id: `${turn.id}-${index}`, name, content, type: index === 0 ? 'DOCX' : 'MD', description: index === 0 ? '方案示例' : '清单示例',
  }));
}

function FileCards({ files, delivery }) {
  return files.map(file => <DeliveryCard key={file.id} file={file} delivery={delivery}
    onDownload={() => file.type === 'DOCX' ? downloadWord(file.name, file.content, { structured: file.structured })
      : downloadText(file.name, file.content, file.type === 'CSV' ? 'text/csv;charset=utf-8' : undefined)}/>);
}

export function ConversationDemoHeader({ title, backLabel, onBack, onOpenNav, children }) {
  const clippedTitle = Array.from(titleSegments.segment(title), part => part.segment).slice(0, 18).join('');
  return <header className="ds-research-chat-head demo-chat-head">
    <PageBackButton label={backLabel} onClick={onBack}/>
    <h1 title={title} aria-label={title}>{clippedTitle}</h1>
    <div className="demo-chat-actions">
      {onOpenNav && <IconButton className="demo-open-nav" label="打开演示导航" onClick={onOpenNav}><Menu size={18} aria-hidden="true"/></IconButton>}
      {children}
    </div>
  </header>;
}

function ScenarioChat({ scene, launch, onBack, onOpenNav, onReplay, delivery }) {
  const [turns, setTurns] = useState(() => [initialTurn(scene, launch)]);
  const [draft, setDraft] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [model, setModel] = useState(launch?.model ?? 'flash');
  const [progress, setProgress] = useState(null);
  const [fileOpen, setFileOpen] = useState(false);
  const scroll = useRef(null);
  const previousLength = useRef(turns.length);
  const panelId = `demo-files-${scene.id}`;
  const files = turns.filter(turn => turn.completed && turn.reply === 'execute').flatMap(demoFiles);
  const busy = turns.some(turn => (turn.reply === 'execute' || turn.reply === 'plan') && !turn.completed);

  useLayoutEffect(() => {
    if (turns.length > previousLength.current) {
      const newest = scroll.current.querySelector('.demo-turn:last-child');
      scroll.current.scrollTop += newest.getBoundingClientRect().top - scroll.current.getBoundingClientRect().top - 24;
    }
    previousLength.current = turns.length;
  }, [turns.length]);

  function keepResponseVisible(element) {
    const viewport = scroll.current.getBoundingClientRect();
    const target = element?.getBoundingClientRect();
    if (target?.top >= viewport.bottom && target.top < viewport.bottom + 130) {
      scroll.current.scrollTop += target.top - viewport.top - 150;
    }
  }
  // A revealed response may contain a form much taller than the reading viewport.
  // Bring its start into view only when the preceding turn is still in view.
  const reveal = useRef(keepResponseVisible).current;

  function finish(id) {
    setTurns(previous => previous.map(turn => turn.id === id ? { ...turn, completed: true } : turn));
  }

  function chooseIntent(turn, option, selectedAttachments) {
    const next = createTurn('plan', { text: option.title, option, attachments: selectedAttachments });
    setTurns(previous => {
      if (previous.find(message => message.id === turn.id)?.selected) return previous;
      return [...previous.map(message => message.id === turn.id ? { ...message, selected: option } : message), next];
    });
  }

  function ask(question, kind, selectedAttachments) {
    if (busy) return false;
    const answer = followUps[kind]?.find(([prompt]) => prompt === question)?.[1];
    setTurns(previous => [...previous, createTurn('answer', { text: question, answer, attachments: selectedAttachments })]);
    return true;
  }

  function send() {
    if (busy) return;
    const question = draft.trim() || '请根据我补充的材料继续。';
    const pending = turns.find(turn => turn.reply === 'intent' && !turn.selected);
    if (pending && draft.trim()) {
      chooseIntent(pending, {
        title: question,
        result: '我已记录你补充的研究方向。可以先把问题整理成研究对象、关注的家庭支持方式和期望交付三项。',
        points: ['先核对可用的资料和研究范围。', '再用下方的专业能力整理检索策略或研究方案。'],
      }, attachments);
    } else {
      ask(question, scene.id, attachments);
    }
    setDraft('');
    setAttachments([]);
  }

  function useCapability(item, direction) {
    if (busy) return;
    setTurns(previous => [...previous, createTurn('config', {
      text: '结合当前对话中的研究方向继续。', item, config: demoConfiguration(item, direction),
    })]);
  }

  function confirm(turn, config) {
    if (busy) return;
    const confirmed = configurationFields(turn.item).map((field, index) => [field.label, config.values[index]?.trim() || '未填写']);
    const next = createTurn('execute', { item: turn.item, confirmed, contextual: turn.contextual, attachments: config.attachments,
      work: demoWork(turn.item, turn.caseReplay, turn.contextual) });
    setTurns(previous => {
      if (previous.find(message => message.id === turn.id)?.locked) return previous;
      return [...previous.map(message => message.id === turn.id ? { ...message, locked: true, config } : message), next];
    });
  }

  function followUp(kind) {
    return <FollowUpQuestions outlined lockAfterChoice disabled={busy}
      questions={followUps[kind].map(([question]) => question)} onChoose={question => ask(question, kind)}/>;
  }

  function renderReply(turn) {
    const { reply, item, option, work } = turn;
    if (reply === 'intent') return <PreviewAnswer steps={freeThinking} onReveal={reveal}>
      <p>如果你的目标是尽快形成一篇可推进的论文，建议先从<strong>你能拿到的材料</strong>倒推研究设计。这个主题可以沿文献、照护现况或家庭干预三个方向展开。</p>
      <RichSections sections={freeOverview}/>
      <Confirmation selected={turn.selected} onChoose={choice => chooseIntent(turn, choice)}/>
    </PreviewAnswer>;

    if (reply === 'plan') return <>
      <DemoRun steps={freeSteps} delay={1100} checkpoints={freeCheckpoints} onComplete={() => finish(turn.id)}/>
      {turn.completed && <Revealed onReveal={reveal}>
        <p>{option.result}</p>
        <KeyPoints points={option.points}/>
        <Recommendations onUse={capability => useCapability(capability, option.title)}/>
        {followUp('free')}
      </Revealed>}
    </>;

    if (reply === 'config') return <PreviewAnswer onReveal={reveal} steps={turn.caseReplay ? evidenceThinking[item.id] : [
      ['确定能力用途', `对照「${item.name}」的输入要求，保留已经确认的研究方向。`],
      ['核对研究边界', '将研究对象、材料条件和所需交付整理到配置中，预留需要你确认的字段。'],
      ['准备任务执行', '等待配置提交，再按研究方向组织执行步骤和交付内容。'],
    ]}>
      <AgentIdentity item={item} description={item.description}/>
      <CapabilityOverview item={item}/>
      <SourceConfiguration item={item} topic={turn.text} model={model} locked={turn.locked} saved={turn.config}
        onConfirm={config => confirm(turn, config)}/>
    </PreviewAnswer>;

    if (reply === 'execute') return <>
      <DemoRun steps={work.steps} delay={work.delay} checkpoints={work.checkpoints} agent={item.kind === 'agent'}
        onProgress={next => setProgress({ ...next, turnId: turn.id })} onComplete={() => finish(turn.id)}/>
      {turn.completed && <Revealed onReveal={reveal}>
        <p>{work.result}</p>
        {work.sections ? <><RichSections sections={work.sections}/><p className="demo-case-source">来源为 <a href={evidenceCaseUrl} target="_blank" rel="noreferrer">KGcure 循证搜索案例</a>。本地演示使用案例记录。</p></> : <KeyPoints points={work.points}/>}
        <div className="sp-source-deliveries"><FileCards files={demoFiles(turn)} delivery={delivery}/></div>
        {item.kind === 'skill' && followUp(turn.contextual ? 'capability' : 'skill')}
      </Revealed>}
    </>;

    return <PreviewAnswer duration={1400} steps={[[ '接续上一轮', '根据已确认的研究范围，整理这条追问的回答。' ]]} onReveal={reveal}>
      <p>{turn.answer || '我已收到你的补充。可以把新的条件补进研究范围，再核对它会影响哪些检索词、筛选规则或交付字段。'}</p>
    </PreviewAnswer>;
  }

  return <div className="ds-research-chat demo-chat">
    <div className="ds-research-chat-layout">
      <div className="ds-research-center">
        <ConversationDemoHeader title={scene.title} onBack={onBack} onOpenNav={onOpenNav}>
          <IconButton label="重新演示" onClick={onReplay}><RotateCcw size={16} aria-hidden="true"/></IconButton>
          <FilePanelToggle open={fileOpen} controls={panelId} onToggle={() => setFileOpen(!fileOpen)}/>
        </ConversationDemoHeader>
        <div className="sp-chat-scroll" ref={scroll}>
          <div className="sp-reading-column">
            {turns.map(turn => <div key={turn.id} className="demo-turn">
              <UserMessage turn={turn}/>
              <article className="sp-message sp-assistant-message" aria-label="助手回复">
                <div className="sp-assistant-body">{renderReply(turn)}</div>
              </article>
            </div>)}
          </div>
        </div>
        <div className="sp-chat-composer-dock">
          {progress && <TodoPanel key={`${progress.turnId}-${progress.done}`} {...progress}/>}
          <Composer chat draft={draft} onDraft={setDraft} model={model} onModel={setModel}
            attachments={attachments} onAttach={selected => setAttachments(current => addComposerAttachments(current, selected))}
            onRemove={id => setAttachments(current => current.filter(file => file.id !== id))}
            onSend={send} sendDisabled={busy} placeholder={busy ? '任务进行中，你可以先编辑后续问题…' : '继续提问，或补充您的要求'}/>
          <p className="sp-preview-disclaimer">演示对话 · 使用示例数据</p>
        </div>
      </div>
      {fileOpen && <aside className="sp-file-panel" id={panelId} aria-label="会话文件">
        <header><h2>会话文件</h2><IconButton label="关闭文件面板" onClick={() => setFileOpen(false)}><X size={18} aria-hidden="true"/></IconButton></header>
        {files.length ? <div className="ds-chat-file-list"><FileCards files={files} delivery={delivery}/></div> :
          <div className="sp-file-empty"><SpaceEmptyIllustration/><strong>当前还没有文件</strong></div>}
      </aside>}
    </div>
  </div>;
}

function Revealed({ onReveal, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => { onReveal(ref.current); }, [onReveal]);
  return <div className="demo-answer demo-results" ref={ref}>{children}</div>;
}

export function ConversationDemos({ activeScene, launch, getDelivery, onBack, onOpenNav }) {
  const sceneId = activeScene?.id;
  const contextual = Boolean(sceneId && launch?.sceneId === sceneId && capabilityById(launch.ability)?.kind === sceneId);
  const [visited, setVisited] = useState([]);
  const [replays, setReplays] = useState({});
  useEffect(() => {
    if (sceneId && !contextual) setVisited(previous => previous.includes(sceneId) ? previous : [...previous, sceneId]);
  }, [sceneId, contextual]);

  function renderScene(scene, sessionId, visible, entry) {
    return <div className="conversation-demos demo-scene" hidden={!visible} key={sessionId}>
      <ScenarioChat key={replays[sessionId] ?? 0} scene={scene} launch={entry} delivery={getDelivery(scene)} onBack={onBack} onOpenNav={onOpenNav}
        onReplay={() => setReplays(previous => ({ ...previous, [sessionId]: (previous[sessionId] ?? 0) + 1 }))}/>
    </div>;
  }

  return <>{conversationScenes.filter(scene => visited.includes(scene.id) || (!contextual && scene.id === sceneId))
    .map(scene => renderScene(scene, scene.id, !contextual && scene.id === sceneId))}
    {contextual && renderScene(activeScene, launch.id, true, launch)}
  </>;
}
