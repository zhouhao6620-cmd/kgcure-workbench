import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BookOpen, ChevronDown, Copy, FileText, ListTodo, Menu } from 'lucide-react';
import { AgentCard, Composer, IconButton, SkillCard } from '../design-preview/components.jsx';
import { AgentIdentity, ConversationCapabilityLabel, FilePanelToggle, TaskStepMarker, taskStepLabels } from '../design-preview/ConversationPatterns.jsx';
import { ConversationFileCards, ConversationFilesPanel, useConversationFileDrawer } from '../design-system/ConversationFiles.jsx';
import { ConversationPrompt, FollowUpQuestions } from '../design-system/ConversationPrompt.jsx';
import { RecommendationHeading } from '../design-system/RecommendationHeading.jsx';
import { ReplyActions } from '../design-system/ReplyActions.jsx';
import { ResearchActivity, ResearchStageProgress, ResearchTaskSteps, ResearchThinking, capabilityThinkingDuration, freeThinkingDuration, useActivityElapsed, visibleActivityEntries } from '../design-system/ResearchActivity.jsx';
import { SourceConfiguration, configurationFields, configurationSummary, taskMaterialsConfirmed } from '../design-system/TaskConfiguration.jsx';
import { PageBackButton, PageShareButton } from '../design-system/SecondaryPageShell.jsx';
import { addComposerAttachments } from '../design-system/composer-sources.js';
import { capabilityById } from '../content/catalog.js';
import { downloadConversation } from '../content/conversation-transcript.js';
import { capabilityDemos } from '../content/capability-demos.js';
import { configurationExamples, configurationExampleWork } from '../content/conversation-configuration-examples.js';
import { conversationDemoCapability, conversationSceneId, conversationScenes, demoConfiguration, demoWork, followUps, freeCheckpoints, freeSteps, intentOptions, publicConversationScene, recommendedAgents, recommendedSkills } from '../content/conversation-demo-scenes.js';
import { evidenceCaseUrl, evidenceThinking, freeOverview, freeThinking } from '../content/conversation-evidence-replay.js';
import './conversation-demos.css';

const thinkingDuration = 7600;
const publicIntroDuration = 12000;
const publicExecutionDuration = 12000;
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
  if (scene === publicConversationScene) return createTurn('intent', { text: scene.prompt });
  const example = configurationExamples[scene.ability];
  const item = conversationDemoCapability(scene);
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

function PreviewAnswer({ duration = thinkingDuration, steps, onReveal, children }) {
  return <ResearchThinking duration={duration} steps={steps}>
    <Revealed onReveal={onReveal} className="demo-answer">{children}</Revealed>
  </ResearchThinking>;
}

function DemoRun({ steps, delay, checkpoints, freeChat = false, publicDemo = false, resultShown, onTodoUpdate, onProgressReveal, onComplete }) {
  const [stage, setStage] = useState(0);
  const [startedAt] = useState(Date.now);
  const todoHeading = useRef(null);
  const latestCheckpoint = useRef(null);
  const done = stage === steps.length;
  const preparation = freeChat ? 0 : publicDemo ? publicExecutionDuration : capabilityThinkingDuration;
  const elapsed = useActivityElapsed(startedAt, preparation + steps.length * delay);
  const preparing = elapsed < preparation;
  const complete = useRef(onComplete);
  complete.current = onComplete;
  const updateTodo = useRef(onTodoUpdate);
  updateTodo.current = onTodoUpdate;

  useEffect(() => {
    if (done) {
      complete.current();
      return;
    }
    if (preparing) return;
    const timer = window.setTimeout(() => setStage(value => value + 1), delay);
    return () => window.clearTimeout(timer);
  }, [delay, done, preparing, stage]);

  const history = (freeChat ? steps.slice(0, stage + 1) : steps).flatMap(({ label, summary, tool, result, events }) => {
    const entries = events ?? [[tool ? 'read' : 'note', tool || '更新任务说明', summary], ...(result ? [['check', '记录阶段产出', result]] : [])];
    return entries.map(([kind, title, detail], eventIndex) => ({ id: `${label}-${eventIndex}`, kind, title, detail }));
  });
  const reachedCheckpoints = checkpoints.filter(item => item.after <= stage);
  const checkpointCount = reachedCheckpoints.length;
  const showTodo = freeChat ? elapsed >= delay / 2 : !preparing;

  useLayoutEffect(() => {
    if (showTodo) updateTodo.current?.({ steps, stage });
  }, [showTodo, stage, steps]);

  useLayoutEffect(() => {
    if (!onProgressReveal || !showTodo || (done && !resultShown)) return;
    const target = checkpointCount > 0 ? latestCheckpoint.current : todoHeading.current;
    const frame = window.requestAnimationFrame(() => onProgressReveal(target));
    return () => window.cancelAnimationFrame(frame);
  }, [showTodo, done, resultShown, checkpointCount, onProgressReveal]);

  return <ResearchActivity entries={visibleActivityEntries(history, elapsed, preparation)} elapsed={Math.floor(elapsed / 1000)}
    running={freeChat && !done} completed={done} mode={freeChat ? 'thinking' : 'execution'} expanded={freeChat || publicDemo || preparing}>
    {showTodo && <ResearchTaskSteps labels={steps.map(step => step.label)} stage={stage} showTitle={publicDemo} headingRef={todoHeading}/>}
    {checkpointCount > 0 && <ResearchStageProgress count={checkpointCount}>
      <ol className="demo-stage-copy" aria-live="polite" aria-relevant="additions">
        {reachedCheckpoints.map((checkpoint, index) => <li key={checkpoint.after}
          ref={index === checkpointCount - 1 ? latestCheckpoint : null}>
          <h5>{checkpoint.title}</h5>
          <p>{checkpoint.summary}</p>
          <p>下一步：{checkpoint.next}</p>
        </li>)}
      </ol>
    </ResearchStageProgress>}
  </ResearchActivity>;
}

function AgentTodoDock({ steps, stage }) {
  return <details className="demo-todo" aria-label="输入框上方的待办事项">
    <summary>
      <ListTodo size={16} strokeWidth={1.7} aria-hidden="true"/>
      <span>待办事项</span>
      <small>{stage < steps.length && <TaskStepMarker status="loading"/>}已完成 {stage}/{steps.length}</small>
      <ChevronDown size={16} strokeWidth={1.7} aria-hidden="true"/>
    </summary>
    <ul tabIndex={0}>
      {steps.map(({ label }, index) => {
        const status = index < stage ? 'success' : index === stage ? 'loading' : 'pending';
        return <li key={`${index}-${label}`} data-status={status} aria-current={status === 'loading' ? 'step' : undefined}>
          <TaskStepMarker status={status}/><span>{label}</span><small>{taskStepLabels[status]}</small>
        </li>;
      })}
    </ul>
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

function Recommendations({ onOpenDemo }) {
  return conversationScenes.filter(scene => scene.ability).map(scene => {
    const isSkill = scene.id === 'skill';
    const Card = isSkill ? SkillCard : AgentCard;
    const cards = isSkill ? recommendedSkills : recommendedAgents;
    const preview = { name: conversationDemoCapability(scene).name, onOpen: () => onOpenDemo(scene) };
    return <section key={scene.id} className="sp-recommendation-group">
      <RecommendationHeading kind={scene.id}>
        {isSkill ? '推荐科研Skill，更好完成任务' : '科研目标&背景材料准备充分的，推荐使用科研Agent'}
      </RecommendationHeading>
      <div className={isSkill ? 'sp-recommendation-grid sp-three-skills' : 'sp-two-agents'}>
        {cards.map(item => <Card key={item.id} item={item} context="chat" preview={preview}/>)}
      </div>
    </section>;
  });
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

function ScenarioChat({ scene, title, launch, visible, onBack, onOpenNav, onOpenDemo, onShare, onBranch, onSnapshot, delivery }) {
  const publicDemo = !launch && scene === publicConversationScene;
  const [turns, setTurns] = useState(() => [initialTurn(scene, launch)]);
  const [draft, setDraft] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [model, setModel] = useState(launch?.model ?? 'flash');
  const [dockTodo, setDockTodo] = useState(null);
  const [fileOpen, setFileOpen] = useConversationFileDrawer(delivery.previewOpen);
  const scroll = useRef(null);
  const previousLength = useRef(turns.length);
  const rememberTranscript = useRef(null);
  const panelId = `demo-files-${scene.id}`;
  const files = turns.filter(turn => turn.completed && turn.reply === 'execute').flatMap(demoFiles);
  const busy = turns.some(turn => (turn.reply === 'execute' || turn.reply === 'plan') && !turn.completed);
  const agentRun = turns.findLast(turn => turn.reply === 'execute' && turn.item.kind === 'agent');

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
  const scrollToProgress = useRef(element => {
    const viewport = scroll.current;
    if (!viewport?.clientHeight || !element) return;
    const target = element.getClientRects().length ? element : element.closest('details')?.querySelector('summary');
    if (!target) return;
    viewport.scrollTo({
      top: viewport.scrollTop + target.getBoundingClientRect().top - viewport.getBoundingClientRect().top - 24,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }).current;

  function finish(id) {
    setTurns(previous => previous.map(turn => turn.id === id ? { ...turn, completed: true } : turn));
  }

  function chooseIntent(turn, option, selectedAttachments) {
    let next;
    if (publicDemo) {
      const item = conversationDemoCapability(scene);
      const { defaults } = configurationExamples[item.id];
      next = createTurn('config', { text: option.title, item, example: true, attachments: selectedAttachments,
        config: { values: { ...defaults, question: option.reviewQuestion ?? option.title }, attachments: selectedAttachments ?? [] } });
    } else {
      next = createTurn('plan', { text: option.title, option, attachments: selectedAttachments });
    }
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

  function confirm(turn, config) {
    if (busy) return;
    const example = turn.example && configurationExamples[turn.item.id];
    const confirmed = configurationSummary(example?.fields ?? configurationFields(turn.item), config);
    const work = example ? configurationExampleWork(turn.item, config) : demoWork(turn.item, turn.caseReplay, turn.contextual, turn.text);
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
    const completedReply = (content, files, beforeActions) => <DemoReply files={files} beforeActions={beforeActions} getTranscript={() => transcript(turn)}
      onBranch={() => onBranch(transcript(turn))}>{content}</DemoReply>;
    if (reply === 'intent') {
      const confirmation = <Confirmation selected={turn.selected} onChoose={choice => chooseIntent(turn, choice)}/>;
      return <PreviewAnswer duration={publicDemo ? publicIntroDuration : freeThinkingDuration} steps={freeThinking} onReveal={reveal}>
        {completedReply(<>
          <p>如果你的目标是尽快形成一篇可推进的论文，建议先从<strong>你能拿到的材料</strong>倒推研究设计。这个主题可以沿文献、照护现况或家庭干预三个方向展开。</p>
          <RichSections sections={freeOverview}/>
        </>, undefined, publicDemo ? confirmation : undefined)}
        {!publicDemo && confirmation}
      </PreviewAnswer>;
    }

    if (reply === 'plan') return <>
      <DemoRun steps={freeSteps} delay={1100} checkpoints={freeCheckpoints} freeChat onComplete={() => finish(turn.id)}/>
      {turn.completed && <Revealed onReveal={reveal}>
        {completedReply(<><p>{option.result}</p><KeyPoints points={option.points}/></>)}
        <Recommendations onOpenDemo={target => { if (!busy) onOpenDemo(target); }}/>
        {followUp('free')}
      </Revealed>}
    </>;

    const example = turn.example && configurationExamples[item.id];
    if (reply === 'config') {
      const configuration = <>
        <div data-configuration-intro>
          <AgentIdentity item={item} description={item.description}/>
          <CapabilityOverview item={item}/>
        </div>
        <SourceConfiguration item={item} example={example} topic={turn.text} model={model} locked={turn.locked}
          saved={turn.config} onConfirm={config => confirm(turn, config)}/>
      </>;
      if (publicDemo) return <Revealed onReveal={reveal} className="demo-answer">{configuration}</Revealed>;
      return <PreviewAnswer onReveal={reveal} steps={example?.thinking ?? (turn.caseReplay ? evidenceThinking[item.id] : [
        ['确定能力用途', `对照「${item.name}」的输入要求，保留已经确认的研究方向。`],
        ['核对研究边界', '将研究对象、材料条件和所需交付整理到配置中，预留需要你确认的字段。'],
        ['准备任务执行', '等待配置提交，再按研究方向组织执行步骤和交付内容。'],
      ])}>{configuration}</PreviewAnswer>;
    }

    if (reply === 'execute') return <>
      <DemoRun steps={work.steps} delay={work.delay} checkpoints={work.checkpoints}
        publicDemo={publicDemo} resultShown={turn.completed} onProgressReveal={publicDemo && visible ? scrollToProgress : undefined}
        onTodoUpdate={item.kind === 'agent' ? progress => setDockTodo({ ...progress, turnId: turn.id }) : undefined}
        onComplete={() => finish(turn.id)}/>
      {turn.completed && <Revealed onReveal={publicDemo ? undefined : reveal}>
        {completedReply(<>
          <p>{work.result}</p>
          {work.sections ? <RichSections sections={work.sections}/> : <KeyPoints points={work.points}/>}
        </>, <div className="sp-source-deliveries"><ConversationFileCards files={demoFiles(turn)} delivery={delivery}/></div>)}
        {item.kind === 'skill' && followUp(turn.example ? 'closeReading' : turn.contextual ? 'capability' : 'skill')}
      </Revealed>}
    </>;

    return <PreviewAnswer duration={1400} steps={[[ '接续上一轮', '根据已确认的研究范围，整理这条追问的回答。' ]]}
      onReveal={reveal}>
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
          {dockTodo && dockTodo.turnId === agentRun?.id && <AgentTodoDock key={dockTodo.turnId} steps={dockTodo.steps} stage={dockTodo.stage}/>}
          <Composer chat draft={draft} onDraft={setDraft} model={model} onModel={setModel}
            attachments={attachments} onAttach={selected => setAttachments(current => addComposerAttachments(current, selected))}
            onRemove={id => setAttachments(current => current.filter(file => file.id !== id))}
            onSend={send} sendDisabled={busy} placeholder={busy ? '任务进行中，你可以先编辑后续问题…' : '继续提问，或补充您的要求'}/>
          <p className="sp-preview-disclaimer">内容由AI生成，仅供参考。</p>
        </div>
      </div>
      {fileOpen && <ConversationFilesPanel id={panelId} files={files} delivery={delivery} onClose={() => setFileOpen(false)}/>}
    </div>
  </div>;
}

function Revealed({ onReveal, className = 'demo-answer demo-results', children }) {
  const ref = useRef(null);
  useLayoutEffect(() => { onReveal?.(ref.current); }, [onReveal]);
  return <div className={className} ref={ref}>{children}</div>;
}

export function DemoReply({ children, files, beforeActions, getTranscript, onBranch }) {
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
    {beforeActions}
    <ReplyActions getText={() => body.current.innerText.trim()} onExport={exportReply} onBranch={onBranch}/>
  </>;
}

export function ConversationDemos({ activeScene, launch, getDelivery, getTitle, onBack, onOpenNav, onOpenDemo, onShare, onBranch, onSnapshot }) {
  const sceneId = activeScene?.id;
  const contextual = Boolean(sceneId && launch?.sceneId === sceneId && capabilityById(launch.ability)?.kind === sceneId);
  const [visited, setVisited] = useState([]);
  useEffect(() => {
    if (sceneId && !contextual) setVisited(previous => previous.includes(sceneId) ? previous : [...previous, sceneId]);
  }, [sceneId, contextual]);

  function renderScene(scene, sessionId, visible, entry) {
    return <div className="conversation-demos demo-scene" hidden={!visible} key={sessionId}>
      <ScenarioChat scene={scene} title={getTitle(scene)} launch={entry} visible={visible} delivery={getDelivery(scene)}
        onBack={onBack} onOpenNav={onOpenNav} onOpenDemo={onOpenDemo} onShare={onShare} onBranch={onBranch} onSnapshot={onSnapshot}/>
    </div>;
  }

  return <>{conversationScenes.filter(scene => visited.includes(scene.id) || (!contextual && scene.id === sceneId))
    .map(scene => renderScene(scene, scene.id, !contextual && scene.id === sceneId))}
    {contextual && renderScene(activeScene, launch.id, true, launch)}
  </>;
}
