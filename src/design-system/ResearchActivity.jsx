import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, ChevronDown, Circle, ClipboardCheck, FileText, FolderOpen, ListChecks, ListTodo, LoaderCircle, Orbit, Search } from 'lucide-react';
import { sitePath } from '../site-path.js';
import './research-activity.css';

export const freeThinkingDuration = 15000;
export const capabilityThinkingDuration = 12000;

export function visibleActivityEntries(entries, elapsed, duration) {
  return elapsed >= duration ? entries : entries.slice(0, 1 + Math.floor(elapsed * entries.length / duration));
}

const eventIcons = { read: BookOpen, search: Search, check: ClipboardCheck, file: FileText, folder: FolderOpen, note: Circle };

function TraceItem({ kind = 'note', title, detail, links }) {
  const Icon = eventIcons[kind];
  return <li className="research-trace-item">
    <span className="research-trace-icon"><Icon size={kind === 'note' ? 5 : 15} fill={kind === 'note' ? 'currentColor' : 'none'} strokeWidth={1.7} aria-hidden="true"/></span>
    <div>
      {kind !== 'note' && <strong>{title}</strong>}
      {[].concat(detail).map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      {links && <div className="research-trace-links">{links.map(([name, href]) =>
        <a key={href} href={href} target="_blank" rel="noreferrer">{name}<ArrowUpRight size={12} aria-hidden="true"/></a>,
      )}</div>}
    </div>
  </li>;
}

export function ResearchActivity({ entries, elapsed, running, completed = false, mode = 'execution', expanded = true, children }) {
  const [manualOpen, setManualOpen] = useState(null);
  const open = manualOpen?.expanded === expanded ? manualOpen.open : expanded;
  const thinking = mode === 'thinking';
  const thinkingLabel = running ? '正在思考…' : '已思考';
  const taskLabel = completed ? '任务执行完成' : '正在执行任务';
  const Icon = thinking ? Orbit : ListTodo;
  const bodyId = useId();
  const viewport = useRef(null);
  useLayoutEffect(() => {
    if (!open) return;
    const frame = viewport.current;
    frame.scrollTo({ top: frame.scrollHeight });
  }, [entries.length, open]);

  return <section className="research-activity" aria-label="科研动态" data-mode={mode}>
    <header className="research-activity-head">
      <button className="research-activity-label" type="button" aria-expanded={open} aria-controls={bodyId}
        onClick={() => setManualOpen({ expanded, open: !open })}>
        <Icon size={16} strokeWidth={1.7} aria-hidden="true"/>
        <span>{thinking ? thinkingLabel : `${taskLabel}（${entries.length}条记录）`}</span>
        <ChevronDown size={14} aria-hidden="true"/>
      </button>
      <span className="research-activity-time">用时 {elapsed} 秒</span>
    </header>
    <div id={bodyId} hidden={!open} className="research-activity-viewport" role="region" aria-label="思考动态" tabIndex={0} ref={viewport}>
      <ol className="research-trace-list">{entries.map(({ id, title, ...entry }) =>
        <TraceItem key={id ?? title} title={title} {...entry}/>,
      )}</ol>
    </div>
    {children}
  </section>;
}

export function useActivityElapsed(startedAt, duration = Infinity) {
  const [elapsed, setElapsed] = useState(() => Math.min(duration, Math.max(0, Date.now() - startedAt)));
  useEffect(() => {
    if (!startedAt || elapsed >= duration) return;
    const timer = window.setTimeout(() => setElapsed(Math.min(duration, Date.now() - startedAt)),
      Math.min(250, duration - elapsed));
    return () => window.clearTimeout(timer);
  }, [startedAt, duration, elapsed]);
  return elapsed;
}

export function ResearchThinking({ duration, startedAt, steps, children }) {
  const [initialStart] = useState(Date.now);
  const elapsed = useActivityElapsed(startedAt ?? initialStart, duration);
  const ready = elapsed >= duration;
  const entries = visibleActivityEntries(steps, elapsed, duration).map(([title, detail, kind, links]) => ({ title, detail, kind, links }));
  return <>
    <ResearchActivity entries={entries} elapsed={Math.floor(elapsed / 1000)} running={!ready} mode="thinking" expanded={!ready}/>
    {ready && children}
  </>;
}

export function ResearchTaskSteps({ labels, stage, paused, stopped, showTitle = false, headingRef }) {
  return <>
    {showTitle && <h4 className="research-task-heading" ref={headingRef}>
      <ListTodo size={16} strokeWidth={1.7} aria-hidden="true"/>
      <span>{`待办事项（已完成${stage}/${labels.length}）`}</span>
    </h4>}
    <ol className="research-task-steps" aria-label="待办事项">
      {labels.map((label, index) => {
        const current = index === stage;
        const running = current && !paused && !stopped;
        const status = index < stage ? 'success' : running ? 'loading' : 'pending';
        const text = index < stage ? '已完成' : current ? stopped ? '已停止' : paused ? '已暂停' : '进行中' : '待执行';
        return <li key={`${index}-${label}`} data-status={status} aria-current={current ? 'step' : undefined}>
          <img src={sitePath(`/design-preview/reference-icons/med-task-${index % 6}.svg`)} alt=""/>
          <span>{label}</span>
          <small>{running && <LoaderCircle size={14} className="sp-spin" aria-hidden="true"/>}{text}</small>
        </li>;
      })}
    </ol>
  </>;
}

export function ResearchStageProgress({ count, children }) {
  return <details className="research-stage-progress" aria-label="阶段进展" open>
    <summary><ListChecks size={16} strokeWidth={1.7} aria-hidden="true"/>阶段进展（{count}项进展）<ChevronDown size={14} aria-hidden="true"/></summary>
    {children}
  </details>;
}
