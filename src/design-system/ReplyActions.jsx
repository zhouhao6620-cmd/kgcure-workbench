import { useEffect, useId, useRef, useState } from 'react';
import { Copy, GitFork } from 'lucide-react';
import { IconButton } from '../design-preview/components.jsx';
import { ConversationExportIcon, ExportFormatOptions } from './ExportFormatOptions.jsx';
import './reply-actions.css';

function ReplyIconButton({ label, ...props }) {
  return <IconButton label={label} className="sp-deepseek-action" data-tooltip={label} title={undefined} {...props}/>;
}

export function ReplyActions({ getText, onExport, onBranch }) {
  const [feedback, setFeedback] = useState('');
  const [open, setOpen] = useState(false);
  const exportId = useId();
  const menu = useRef(null);
  const trigger = useRef(null);

  function positionMenu() {
    const { left, top, bottom } = trigger.current.getBoundingClientRect();
    const width = Math.min(190, window.innerWidth - 16);
    const above = window.innerHeight - bottom < 102 && top > window.innerHeight - bottom;
    Object.assign(menu.current.style, {
      left: `${Math.max(8, Math.min(left, window.innerWidth - width - 8))}px`,
      top: above ? 'auto' : `${bottom + 4}px`,
      bottom: above ? `${window.innerHeight - top + 4}px` : 'auto',
    });
  }

  useEffect(() => {
    if (!open) return;
    window.addEventListener('scroll', positionMenu, true);
    window.addEventListener('resize', positionMenu);
    return () => {
      window.removeEventListener('scroll', positionMenu, true);
      window.removeEventListener('resize', positionMenu);
    };
  }, [open]);

  async function copy() {
    setFeedback('');
    try {
      await navigator.clipboard.writeText(getText());
      setFeedback('已复制回复');
    } catch {
      setFeedback('浏览器未允许复制');
    }
  }

  return <div className="sp-message-actions ds-reply-actions" role="group" aria-label="回复操作">
    <ReplyIconButton label="复制对话" onClick={copy}><Copy size={18} aria-hidden="true"/></ReplyIconButton>
    <ReplyIconButton label="导出对话" ref={trigger} popoverTarget={exportId} aria-expanded={open}
      aria-controls={exportId} onClick={positionMenu}>
      <ConversationExportIcon size={18} aria-hidden="true"/>
    </ReplyIconButton>
    <ReplyIconButton label="创建分支对话" onClick={onBranch}><GitFork size={18} aria-hidden="true"/></ReplyIconButton>
    <span className="sp-visually-hidden" role="status">{feedback}</span>
    <div id={exportId} ref={menu} popover="auto" className="sp-history-menu ds-reply-export-menu"
      role="group" aria-label="导出格式" onToggle={event => {
        const showing = event.newState === 'open';
        setOpen(showing);
        if (showing) menu.current.querySelector('button')?.focus({ preventScroll: true });
      }}>
      <ExportFormatOptions onExport={format => {
        menu.current.hidePopover();
        onExport(format);
      }}/>
    </div>
  </div>;
}
