import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, Loader2, RotateCcw } from 'lucide-react';
import { ConversationFileCards, ConversationFilesPanel, useConversationFileDrawer } from '../design-system/ConversationFiles.jsx';
import { taskMaterialsConfirmed, taskMaterialsTitle } from '../design-system/TaskConfiguration.jsx';
import { ConversationCapabilityLabel, TaskStepMarker, ThinkingSummary, taskStepLabels } from '../design-preview/ConversationPatterns.jsx';
import { AgentGlyph, SkillGlyph, StatusTag } from '../design-preview/components.jsx';
import { ConversationDemoHeader, DemoReply } from './ConversationDemos.jsx';
import { ChatFrame } from './chats.jsx';
import './capability-demo.css';

const confirmedRequest = taskMaterialsConfirmed;

export function CapabilityDemo({ item, demo, historyTitle, delivery, onExit, onOpenNav, onRun, onShare, onBranch, onSnapshot }) {
  const [phase, setPhase] = useState(0);
  const [replay, setReplay] = useState(0);
  const [sideOpen, setSideOpen] = useConversationFileDrawer(delivery.previewOpen);
  const scroll = useRef(null);
  const followLatest = useRef(true);
  const finalPhase = 3 + demo.steps.length;
  const completed = phase === finalPhase;
  const type = item.kind === 'skill' ? 'Skill' : 'Agent';
  const Glyph = item.kind === 'skill' ? SkillGlyph : AgentGlyph;
  const id = `demo-${item.id}`;
  const title = item.reviewCases?.[0] ?? item.name;
  const panelId = 'case-demo-files';
  const hasDelivery = Boolean(demo.file);
  const file = hasDelivery ? {
    id: item.id + '-demo',
    name: demo.file + '（演示样例）.md',
    description: '任务演示交付',
    type: 'MD',
    content: [
      '# ' + demo.file,
      '> 任务演示样例，仅展示工作流程。',
      '## 任务输入\n\n' + demo.request,
      '## 输入配置\n\n' + demo.configuration.map(([label, value]) => '- ' + label + '：' + value).join('\n'),
      '## 执行过程\n\n' + demo.steps.map(([label, detail]) => '- ' + label + '：' + detail).join('\n'),
      '## 交付摘要\n\n' + demo.result,
    ].join('\n\n'),
  } : null;

  const configuration = demo.configuration.map(([label, value]) => `${label}：${value}`).join('\n');
  const messages = [{ id: 'request', role: 'user', text: demo.request, capabilityId: item.id }];
  if (phase >= 1) messages.push({ id: 'configuration', role: 'assistant', type: 'transcript', text: `${demo.understanding}\n\n${taskMaterialsTitle}\n${configuration}` });
  if (phase >= 2) messages.push({ id: 'confirmation', role: 'user', text: confirmedRequest });
  if (phase >= 3) messages.push({ id: 'steps', role: 'assistant', type: 'transcript', text: '执行过程\n' +
    demo.steps.slice(0, phase - 2).map(([label, detail]) => `${label}：${detail}`).join('\n') });
  if (completed) messages.push({ id: 'result', role: 'assistant', type: 'transcript', text: demo.result });
  const transcript = { id, title: historyTitle ?? title, messages, files: completed && file ? [{ ...file, messageId: 'result' }] : [] };
  const share = () => onShare(transcript, { link: true });

  useLayoutEffect(() => { onSnapshot(transcript); });

  useEffect(() => {
    if (completed) return;
    const delay = phase === 1 ? 1800 : 950;
    const timer = window.setTimeout(() => setPhase(value => value + 1), delay);
    return () => window.clearTimeout(timer);
  }, [completed, phase, replay]);

  useLayoutEffect(() => {
    const panel = scroll.current;
    if (panel && followLatest.current) panel.scrollTop = phase === 0 ? 0 : panel.scrollHeight;
  }, [phase, replay]);

  function restart() {
    followLatest.current = true;
    if (delivery.previewOpen) delivery.onClosePreview();
    setSideOpen(false);
    setPhase(0);
    setReplay(count => count + 1);
  }

  function trackScroll(event) {
    const panel = event.currentTarget;
    followLatest.current = panel.scrollHeight - panel.scrollTop - panel.clientHeight < 64;
  }

  return <ChatFrame
    header={<ConversationDemoHeader title={title} backLabel="退出演示" onBack={onExit} onOpenNav={onOpenNav}
      onShare={share} showFileAction={!sideOpen && !delivery.previewOpen} onOpenFiles={() => setSideOpen(true)}/>}
    scrollRef={scroll}
    onScroll={trackScroll}
    filePanel={sideOpen && <ConversationFilesPanel id={panelId} files={transcript.files} delivery={delivery} onClose={() => setSideOpen(false)}/>}
    composer={<div className="chat-composer-wrap">
      <section className="sp-compose-block sp-compose-chat" aria-label="演示控制">
        <div className="sp-composer capability-demo-dock">
          <p className="capability-demo-status" data-playing={!completed} role="status">
            {completed ? '实例已完成，马上开始你的任务吧～' : '正在为你回放，真实的实例任务对话动态'}
          </p>
          <div className="capability-demo-actions">
            <button type="button" className="sp-button capability-demo-replay" disabled={!completed} onClick={restart}>
              {completed ? <><RotateCcw size={16} aria-hidden="true"/>重新演示</>
                : <><Loader2 className="sp-spin" size={16} aria-hidden="true"/>任务回放中</>}
            </button>
            <button type="button" className="sp-button sp-button-primary" data-kind={item.kind} onClick={onRun}><Glyph size={18} aria-hidden="true"/>使用{type}开始任务</button>
          </div>
        </div>
      </section>
      <p className="disclaimer">示例任务回放 · 内容仅供演示</p>
    </div>}
  >
    <div key={replay} className="capability-demo-transcript">
      <div className="msg is-user"><div className="bubble"><ConversationCapabilityLabel item={item}/>{demo.request}</div></div>
      {phase >= 1 && <div className="msg is-assistant">
        <ThinkingSummary label="任务理解" duration="过程记录"><p>{demo.understanding}</p></ThinkingSummary>
        <p>{demo.understanding}</p>
        <section className="capability-demo-configuration" aria-label={taskMaterialsTitle}>
          <header>
            <div className="capability-demo-materials-heading"><strong>{taskMaterialsTitle}</strong><span>回看本次任务填写的资料和要求。</span></div>
            <StatusTag status={phase >= 2 ? 'success' : 'warning'}>{phase >= 2 ? '已确认' : '待确认'}</StatusTag>
          </header>
          <dl>{demo.configuration.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        </section>
      </div>}
      {phase >= 2 && <div className="msg is-user"><div className="bubble">{confirmedRequest}</div></div>}
      {phase >= 3 && <div className="msg is-assistant">
        <p><strong>执行过程</strong></p>
        <ol className="capability-demo-steps">
          {demo.steps.slice(0, phase - 2).map(([label, detail], index) => {
            const status = phase > index + 3 ? 'success' : 'loading';
            return <li key={label}>
              <details>
                <summary aria-current={status === 'loading' ? 'step' : undefined}>
                  <TaskStepMarker status={status}/><span className="capability-demo-step-label">{label}</span><small>{taskStepLabels[status]}</small><ChevronDown size={14} aria-hidden="true"/>
                </summary>
                <p>{detail}</p>
              </details>
            </li>;
          })}
        </ol>
      </div>}
      {completed && <div className="msg is-assistant">
        <DemoReply files={transcript.files.length > 0 && <div className="file-grid one"><ConversationFileCards files={transcript.files} delivery={delivery}/></div>}
          getTranscript={() => transcript} onBranch={() => onBranch(transcript)}>
          {transcript.files.length > 0 && <p><strong>任务交付</strong></p>}
          <p>{demo.result}</p>
        </DemoReply>
      </div>}
    </div>
  </ChatFrame>;
}
