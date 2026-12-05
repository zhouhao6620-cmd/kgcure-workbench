import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Activity, ArrowUpRight, BookOpen, ChevronDown, Circle, ClipboardCheck, Copy, FileText, FolderOpen, ListChecks, ListTodo, Menu, Orbit, Search } from 'lucide-react';
import { AgentCard, Composer, IconButton, SkillCard } from '../design-preview/components.jsx';
import { sitePath } from '../site-path.js';
import { AgentIdentity, ConversationCapabilityLabel, FilePanelToggle, TaskStepMarker, ThinkingSummary, taskStepLabels } from '../design-preview/ConversationPatterns.jsx';
import { ConversationFileCards, ConversationFilesPanel, useConversationFileDrawer } from '../design-system/ConversationFiles.jsx';
import { ConversationPrompt, FollowUpQuestions } from '../design-system/ConversationPrompt.jsx';
import { RecommendationHeading } from '../design-system/RecommendationHeading.jsx';
import { ReplyActions } from '../design-system/ReplyActions.jsx';
import { SourceConfiguration, configurationFields, configurationSummary, taskMaterialsConfirmed } from '../design-system/TaskConfiguration.jsx';
import { PageBackButton, PageShareButton } from '../design-system/SecondaryPageShell.jsx';
import { addComposerAttachments } from '../design-system/composer-sources.js';
import { capabilityById } from '../content/catalog.js';
import { downloadConversation } from '../content/conversation-transcript.js';
import { capabilityDemos } from '../content/capability-demos.js';
import { configurationExamples, configurationExampleWork } from '../content/conversation-configuration-examples.js';
import { conversationSceneId, conversationScenes, demoConfiguration, demoWork, followUps, freeCheckpoints, freeSteps, intentOptions, recommendedAgents, recommendedSkills } from '../content/conversation-demo-scenes.js';
import { evidenceCaseUrl, evidenceThinking, freeOverview, freeThinking } from '../content/conversation-evidence-replay.js';
import './conversation-demos.css';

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
  const source = capabilityById(scene.ability);
  const example = configurationExamples[scene.ability];
  const item = example ? { ...source, name: example.name } : source;
  const config = example ? { values: example.defaults, attachments: [] }
    : item ? demoConfiguration(item, undefined, true) : undefined;
  return createTurn(item ? 'config' : 'intent', {
    text: scene.prompt,
    item,
    caseReplay: Boolean(item) && !example,
    config,
    example: Boolean(example),
  });
}

function UserMessage({ turn }) {
  const { item, text, attachments, confirmed } = turn;
  return <article className="sp-message sp-user-message" aria-label="我的消息">
    <div className="sp-user-bubble">
      <ConversationCapabilityLabel item={item}/>
      <p>{confirmed ? taskMaterialsConfirmed : text}</p>
      {!confirmed && Boolean(attachments?.length) && <div className="sp-message-files">{attachments.map(attachment =>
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

function taskStatus(index, stage) {
  return index < stage ? 'success' : index === stage ? 'loading' : 'pending';
}

function DemoTaskSteps({ steps, stage }) {
  return <ol className="demo-task-timeline" aria-label="任务节点">
    {steps.map(({ label }, index) => {
      const status = taskStatus(index, stage);
      return <li key={label} data-status={status} aria-current={status === 'loading' ? 'step' : undefined}>
        <img className="demo-task-step-icon" src={sitePath(`/design-preview/reference-icons/med-task-${index % 6}.svg`)} alt=""/>
        <span className="demo-task-step-label">{label}</span>
        <small className="demo-task-step-status">
          {status === 'loading' && <TaskStepMarker status={status}/>}
          {taskStepLabels[status]}
        </small>
      </li>;
    })}
  </ol>;
}

function TodoPanel({ steps, stage }) {
  return <details className="demo-todo" aria-label="输入框上方的待办事项">
    <summary>
      <ListTodo size={16} strokeWidth={1.7} aria-hidden="true"/>
      <span>待办事项</span>
      <small>已完成 {stage}/{steps.length}</small>
      <ChevronDown size={16} strokeWidth={1.7} aria-hidden="true"/>
    </summary>
    <ul tabIndex={0}>{steps.map(({ label }, index) => {
      const status = taskStatus(index, stage);
      return <li key={label} data-status={status} aria-current={status === 'loading' ? 'step' : undefined}>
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

function DemoRun({ steps, delay, checkpoints, kind, onProgress, onComplete }) {
  const [stage, setStage] = useState(0);
  const [expanded, setExpanded] = useState(true);
  const [extraEventsStage, setExtraEventsStage] = useState(-1);
  const done = stage === steps.length;
  const elapsed = useRunSeconds(!done);
  const report = useRef({ onProgress, onComplete });
  report.current = { onProgress, onComplete };

  useEffect(() => {
    if (kind === 'agent') report.current.onProgress({ steps, stage, done });
    if (done) report.current.onComplete();
    if (done) return;
    const reveal = window.setTimeout(() => setExtraEventsStage(stage), delay / 2);
    const timer = window.setTimeout(() => setStage(value => value + 1), delay);
    return () => { window.clearTimeout(reveal); window.clearTimeout(timer); };
  }, [kind, delay, done, stage, steps]);

  const history = steps.slice(0, stage + 1).flatMap(({ label, summary, tool, result, events }, index) => {
    const entries = events ?? [[tool ? 'read' : 'note', tool || '更新任务说明', summary], ...(result ? [['check', '记录阶段产出', result]] : [])];
    return entries.slice(0, index < stage || extraEventsStage === stage ? entries.length : 1)
      .map(([kind, title, detail], eventIndex) => ({ id: `${label}-${eventIndex}`, kind, title, detail }));
  });
  const label = done ? '任务执行完成' : '任务执行中';
  const reachedCheckpoints = checkpoints.filter(item => item.after <= stage);

  return <section className="demo-execution" aria-label="执行过程" data-kind={kind}>
    <header className="demo-execution-head">
      <button type="button" className="demo-execution-toggle" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        <ListTodo size={16} strokeWidth={1.7} aria-hidden="true"/>
        <span>{label}（共 {steps.length} 个步骤）</span>
        <ChevronDown size={15} aria-hidden="true"/>
      </button>
      <span className="demo-execution-time">用时 {elapsed} 秒</span>
    </header>
    {expanded && <div className="demo-execution-body">
      <DemoTaskSteps steps={steps} stage={stage}/>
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
  const [expanded, setExpanded] = useState(true);
  const list = useRef(null);
  const viewport = useRef(null);
  useLayoutEffect(() => {
    if (!expanded) return;
    const log = list.current;
    const frame = viewport.current;
    function showLatest() {
      if (!frame.clientHeight) return;
      const limit = Number.parseFloat(getComputedStyle(frame).maxHeight);
      const contentHeight = log.offsetHeight;
      const rows = Array.from(log.children);
      const cutoff = contentHeight - limit;
      const firstVisible = (rows.find(row => row.offsetTop >= cutoff) ?? rows.at(-1))?.offsetTop ?? 0;
      log.style.transform = `translateY(-${firstVisible}px)`;
      frame.style.height = running ? '' : `${Math.min(contentHeight - firstVisible, limit)}px`;
      rows.forEach(row => {
        if (row.offsetTop < firstVisible) row.setAttribute('aria-hidden', 'true');
        else row.removeAttribute('aria-hidden');
      });
    }
    showLatest();
    const observer = new ResizeObserver(showLatest);
    observer.observe(frame);
    observer.observe(log);
    return () => observer.disconnect();
  }, [entries.length, expanded, running]);
  return <details className="demo-task-updates" aria-label="科研任务动态" open={expanded}
    onToggle={event => setExpanded(event.currentTarget.open)}>
    <summary><Activity size={16} strokeWidth={1.7} aria-hidden="true"/>科研任务动态<ChevronDown size={14} aria-hidden="true"/></summary>
    <div className="demo-task-activity-viewport" ref={viewport}>
      <ol className="demo-trace-list" ref={list}>{entries.map(({ id, kind, title, detail }, index) =>
        <TraceItem key={id} kind={kind} title={title} detail={detail} current={running && index === entries.length - 1}/>,
      )}</ol>
    </div>
  </details>;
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
  const content = ['演示文件 · 使用示例数据', turn.work.result, ...turn.work.points, '已确认的配置',
    ...turn.confirmed.map(([name, value]) => `${name}：${value}`),
    ...(turn.attachments?.length ? ['材料名称', ...turn.attachments.map(file => file.name)] : []),
    '执行步骤', ...turn.work.steps.map(({ label, summary }, index) => `${index + 1}. ${label}：${summary}`),
    '本文件用于本地交互演示，未执行实际文献检索或研究分析。',
  ].join('\n\n');
  return turn.work.files.map((name, index) => {
    const type = name.split('.').at(-1).toUpperCase();
    return { id: `${turn.id}-${index}`, name, content: `${name.replace(/\.[^.]+$/, '')}\n\n${content}`,
      type, description: type === 'DOCX' ? '文档示例' : '清单示例' };
  });
}

export function ConversationDemoHeader({ title, backLabel, onBack, onOpenNav, onShare, showFileAction, onOpenFiles }) {
  const clippedTitle = Array.from(titleSegments.segment(title), part => part.segment).slice(0, 18).join('');
  return <header className="ds-secondary-bar demo-chat-head">
    <div className="demo-chat-leading">
      <PageBackButton label={backLabel} onClick={onBack}/>
      <IconButton className="demo-open-nav" label="打开演示导航" onClick={onOpenNav}><Menu size={18} aria-hidden="true"/></IconButton>
    </div>
    <h1 title={title} aria-label={title}>{clippedTitle}</h1>
    <div className="ds-secondary-bar-actions demo-chat-actions">
      <PageShareButton label="分享" onClick={onShare}/>
      {showFileAction && <FilePanelToggle open={false} label="文件" text="文件"
        className="ds-conversation-file-toggle" onToggle={onOpenFiles}/>}
    </div>
  </header>;
}

function ScenarioChat({ scene, title, launch, visible, onBack, onOpenNav, onShare, onBranch, onSnapshot, delivery }) {
  const [turns, setTurns] = useState(() => [initialTurn(scene, launch)]);
  const [draft, setDraft] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [model, setModel] = useState(launch?.model ?? 'flash');
  const [progress, setProgress] = useState(null);
  const [fileOpen, setFileOpen] = useConversationFileDrawer(delivery.previewOpen);
  const scroll = useRef(null);
  const previousLength = useRef(turns.length);
  const rememberTranscript = useRef(null);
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
  // Refresh the transcript when a reply becomes visible without starting a new turn.
  const reveal = useRef(element => {
    keepResponseVisible(element);
    rememberTranscript.current?.();
  }).current;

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
    const example = turn.example && configurationExamples[turn.item.id];
    const confirmed = configurationSummary(example?.fields ?? configurationFields(turn.item), config);
    const work = example ? configurationExampleWork(turn.item, config) : demoWork(turn.item, turn.caseReplay, turn.contextual);
    const next = createTurn('execute', { item: turn.item, confirmed, contextual: turn.contextual, attachments: config.attachments,
      example: turn.example, work });
    setTurns(previous => {
      if (previous.some(message => message.id === turn.id && message.locked)) return previous;
      return [...previous.map(message => message.id === turn.id ? { ...message, locked: true, config } : message), next];
    });
  }

  function followUp(kind) {
    return <FollowUpQuestions outlined lockAfterChoice disabled={busy}
      questions={followUps[kind].map(([question]) => question)} onChoose={question => ask(question, kind)}/>;
  }

  function transcript(throughTurn) {
    const entries = throughTurn ? turns.slice(0, turns.indexOf(throughTurn) + 1) : turns;
    const elements = scroll.current.querySelectorAll('.demo-turn');
    const messages = entries.flatMap((entry, index) => {
      const element = elements[index];
      const reply = element.querySelector('[data-reply-text], [data-configuration-intro]');
      return [
        { id: `${entry.id}-user`, role: 'user', text: element.querySelector('.sp-user-bubble > p').innerText,
          capabilityId: entry.item?.id, attachments: entry.attachments,
          ...(entry.confirmed ? { type: 'configuration-confirmation' } : {}) },
        ...(reply ? [{ id: entry.id, role: 'assistant', type: 'transcript', text: reply.innerText.trim(),
          ...(entry.locked ? { config: entry.config } : {}) }] : []),
      ];
    });
    return {
      id: conversationSceneId(scene), title, model, messages,
      files: entries.filter(entry => entry.completed && entry.reply === 'execute')
        .flatMap(entry => demoFiles(entry).map(file => ({ ...file, messageId: entry.id }))),
    };
  }

  rememberTranscript.current = visible && !launch ? () => onSnapshot(transcript()) : null;
  useLayoutEffect(() => { rememberTranscript.current?.(); }, [turns, model, title, visible]);

  function shareConversation() { onShare(transcript(), { link: !launch }); }

  function renderReply(turn) {
    const { reply, item, option, work } = turn;
    const completedReply = (content, files) => <DemoReply files={files} getTranscript={() => transcript(turn)}
      onBranch={() => onBranch(transcript(turn))}>{content}</DemoReply>;
    if (reply === 'intent') return <PreviewAnswer steps={freeThinking} onReveal={reveal}>
      {completedReply(<>
        <p>如果你的目标是尽快形成一篇可推进的论文，建议先从<strong>你能拿到的材料</strong>倒推研究设计。这个主题可以沿文献、照护现况或家庭干预三个方向展开。</p>
        <RichSections sections={freeOverview}/>
      </>)}
      <Confirmation selected={turn.selected} onChoose={choice => chooseIntent(turn, choice)}/>
    </PreviewAnswer>;

    if (reply === 'plan') return <>
      <DemoRun steps={freeSteps} delay={1100} checkpoints={freeCheckpoints} kind="free" onComplete={() => finish(turn.id)}/>
      {turn.completed && <Revealed onReveal={reveal}>
        {completedReply(<><p>{option.result}</p><KeyPoints points={option.points}/></>)}
        <Recommendations onUse={capability => useCapability(capability, option.title)}/>
        {followUp('free')}
      </Revealed>}
    </>;

    const example = turn.example && configurationExamples[item.id];
    if (reply === 'config') return <PreviewAnswer onReveal={reveal} steps={example?.thinking ?? (turn.caseReplay ? evidenceThinking[item.id] : [
      ['确定能力用途', `对照「${item.name}」的输入要求，保留已经确认的研究方向。`],
      ['核对研究边界', '将研究对象、材料条件和所需交付整理到配置中，预留需要你确认的字段。'],
      ['准备任务执行', '等待配置提交，再按研究方向组织执行步骤和交付内容。'],
    ])}>
      <div data-configuration-intro>
        <AgentIdentity item={item} description={item.description}/>
        <CapabilityOverview item={item}/>
      </div>
      <SourceConfiguration item={item} example={example} topic={turn.text} model={model} locked={turn.locked}
        saved={turn.config} onConfirm={config => confirm(turn, config)}/>
    </PreviewAnswer>;

    if (reply === 'execute') return <>
      <DemoRun steps={work.steps} delay={work.delay} checkpoints={work.checkpoints} kind={item.kind}
        onProgress={next => setProgress({ ...next, turnId: turn.id })} onComplete={() => finish(turn.id)}/>
      {turn.completed && <Revealed onReveal={reveal}>
        {completedReply(<>
          <p>{work.result}</p>
          {work.sections ? <RichSections sections={work.sections}/> : <KeyPoints points={work.points}/>}
        </>, <div className="sp-source-deliveries"><ConversationFileCards files={demoFiles(turn)} delivery={delivery}/></div>)}
        {item.kind === 'skill' && followUp(turn.example ? 'closeReading' : turn.contextual ? 'capability' : 'skill')}
      </Revealed>}
    </>;

    return <PreviewAnswer duration={1400} steps={[[ '接续上一轮', '根据已确认的研究范围，整理这条追问的回答。' ]]} onReveal={reveal}>
      {completedReply(<p>{turn.answer || '我已收到你的补充。可以把新的条件补进研究范围，再核对它会影响哪些检索词、筛选规则或交付字段。'}</p>)}
    </PreviewAnswer>;
  }

  return <div className="ds-research-chat demo-chat">
    <div className="ds-research-chat-layout">
      <div className="ds-research-center">
        <ConversationDemoHeader title={title} onBack={onBack} onOpenNav={onOpenNav} onShare={shareConversation}
          showFileAction={!fileOpen && !delivery.previewOpen} onOpenFiles={() => setFileOpen(true)}/>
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
      {fileOpen && <ConversationFilesPanel id={panelId} files={files} delivery={delivery} onClose={() => setFileOpen(false)}/>}
    </div>
  </div>;
}

function Revealed({ onReveal, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => { onReveal(ref.current); }, [onReveal]);
  return <div className="demo-answer demo-results" ref={ref}>{children}</div>;
}

export function DemoReply({ children, files, getTranscript, onBranch }) {
  const body = useRef(null);
  function exportReply(format) {
    const transcript = getTranscript();
    const reply = transcript.messages.at(-1);
    downloadConversation({ ...transcript, title: transcript.title + ' · 回复', messages: [reply],
      files: transcript.files.filter(file => file.messageId === reply.id) }, format);
  }

  return <>
    <div className="demo-reply-text" data-reply-text ref={body}>{children}</div>
    {files}
    <ReplyActions getText={() => body.current.innerText.trim()} onExport={exportReply} onBranch={onBranch}/>
  </>;
}

export function ConversationDemos({ activeScene, launch, getDelivery, getTitle, onBack, onOpenNav, onShare, onBranch, onSnapshot }) {
  const sceneId = activeScene?.id;
  const contextual = Boolean(sceneId && launch?.sceneId === sceneId && capabilityById(launch.ability)?.kind === sceneId);
  const [visited, setVisited] = useState([]);
  useEffect(() => {
    if (sceneId && !contextual) setVisited(previous => previous.includes(sceneId) ? previous : [...previous, sceneId]);
  }, [sceneId, contextual]);

  function renderScene(scene, sessionId, visible, entry) {
    return <div className="conversation-demos demo-scene" hidden={!visible} key={sessionId}>
      <ScenarioChat scene={scene} title={getTitle(scene)} launch={entry} visible={visible} delivery={getDelivery(scene)}
        onBack={onBack} onOpenNav={onOpenNav} onShare={onShare} onBranch={onBranch} onSnapshot={onSnapshot}/>
    </div>;
  }

  return <>{conversationScenes.filter(scene => visited.includes(scene.id) || (!contextual && scene.id === sceneId))
    .map(scene => renderScene(scene, scene.id, !contextual && scene.id === sceneId))}
    {contextual && renderScene(activeScene, launch.id, true, launch)}
  </>;
}
