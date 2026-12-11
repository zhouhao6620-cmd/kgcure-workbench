import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, Download, Maximize2, Minimize2, X } from 'lucide-react';
import { Button, IconButton, Modal, SpaceEmptyIllustration } from '../design-preview/components.jsx';
import { DeliveryCard } from '../design-preview/ConversationPatterns.jsx';
import { downloadWord } from '../design-preview/word-file.js';
import { downloadText } from '../content/catalog.js';
import { ConversationFileContent } from './ConversationFileContent.jsx';
import { AkkDemoFile, akkDemoShareLink, akkDemoTitle, downloadAkkDemoFile } from './AkkDemoFile.jsx';
import { PageShareButton } from './SecondaryPageShell.jsx';
import './conversation-files.css';

const filenameSegmenter = new Intl.Segmenter('zh-CN', { granularity: 'grapheme' });
const filenameLimit = 20;

function downloadFile(file) {
  if (file.type === 'DOCX') downloadWord(file.name, file.content, { structured: file.structured });
  else downloadText(file.name, file.content, file.type === 'CSV' ? 'text/csv;charset=utf-8' : undefined);
}

export function useConversationFileDrawer(previewOpen) {
  const [open, setOpen] = useState(false);
  useEffect(() => { if (previewOpen) setOpen(false); }, [previewOpen]);
  return [open && !previewOpen, setOpen];
}

export function ConversationFileCards({ files, delivery }) {
  return files.map(file => <DeliveryCard key={file.id} file={file} delivery={delivery}
    onOpen={file.content && delivery.onPreview ? () => delivery.onPreview(file) : undefined}
    onDownload={() => downloadFile(file)}/>);
}

export function ConversationFilesPanel({ id, files, delivery, onClose }) {
  return <aside className="sp-file-panel ds-conversation-file-panel" id={id} aria-label="当前对话中的文件"
    onKeyDown={event => { if (event.key === 'Escape') onClose(); }}>
    <header>
      <h2>当前对话中的文件</h2>
      <IconButton label="关闭文件列表" onClick={onClose}><X size={18} aria-hidden="true"/></IconButton>
    </header>
    {files.length ? <div className="ds-chat-file-list"><ConversationFileCards files={files} delivery={delivery}/></div> :
      <div className="sp-file-empty"><SpaceEmptyIllustration/><strong>当前还没有文件</strong></div>}
  </aside>;
}

export function ConversationFilePreview({ file, demoReport, onNotice, onClose }) {
  const [wide, setWide] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [shareOpen, setShareOpen] = useState(false);
  const dismiss = useRef(null);
  const shareInput = useRef(null);
  const filename = demoReport ? akkDemoTitle : file.name;
  const suffix = filename.match(/\.[a-z0-9]{1,8}$/i)?.[0] ?? '';
  const basename = suffix ? filename.slice(0, -suffix.length) : filename;
  const characters = Array.from(filenameSegmenter.segment(basename), part => part.segment);
  const visibleName = characters.length > filenameLimit
    ? characters.slice(0, filenameLimit).join('').trimEnd() + '…'
    : basename;
  useLayoutEffect(() => {
    const previous = document.activeElement;
    dismiss.current.focus({ preventScroll: true });
    return () => { if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  }, []);

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(akkDemoShareLink());
      onNotice('已复制文件预览链接');
    } catch {
      shareInput.current?.focus();
      shareInput.current?.select();
      onNotice('已选中链接，可手动复制');
    }
  }

  return <><aside className={`ds-conversation-document${wide ? ' is-wide' : ''}`} aria-label="文件预览"
    onKeyDown={event => { if (event.key === 'Escape') onClose(); }}>
    <header className="ds-conversation-document-header">
      <h2 title={filename} aria-label={filename}>
        <span className="ds-conversation-document-name">{visibleName}</span>
        {suffix && <span className="ds-conversation-document-suffix">{suffix}</span>}
      </h2>
      <div className="ds-conversation-document-actions">
        {demoReport && <PageShareButton label="分享当前文件" onClick={() => setShareOpen(true)}/>}
        <IconButton className="ds-conversation-view-toggle" label={wide ? '恢复分屏预览' : '展开文件预览'} onClick={() => setWide(open => !open)}>
          {wide ? <Minimize2 size={18} aria-hidden="true"/> : <Maximize2 size={18} aria-hidden="true"/>}
        </IconButton>
        <IconButton label="下载当前文件" onClick={demoReport ? downloadAkkDemoFile : () => downloadFile(file)}><Download size={18} aria-hidden="true"/></IconButton>
        <IconButton label="关闭文件预览" ref={dismiss} onClick={onClose}><X size={18} aria-hidden="true"/></IconButton>
      </div>
    </header>
    <div className="ds-conversation-document-toolbar">
      <div className="ds-conversation-zoom-control">
        <select aria-label="缩放比例" value={zoom} onChange={event => setZoom(Number(event.target.value))}>
          {[75, 100, 125, 150].map(value => <option key={value} value={value}>{value}%</option>)}
        </select>
        <ChevronDown size={14} strokeWidth={1.7} aria-hidden="true"/>
      </div>
    </div>
    <div className="ds-conversation-document-scroll" tabIndex={0} aria-label="文件正文">
      <div className="ds-conversation-document-zoom" style={{ zoom: zoom / 100 }}>
        {demoReport ? <AkkDemoFile onNotice={onNotice}/> : <ConversationFileContent file={file}/>}
      </div>
    </div>
  </aside>
  {shareOpen && <Modal title="分享文件" onClose={() => setShareOpen(false)}>
    <label className="sp-field"><span>文件预览链接</span>
      <input ref={shareInput} readOnly value={akkDemoShareLink()} onFocus={event => event.target.select()}/>
    </label>
    <p className="ds-muted">此链接可在访问当前预览服务的环境中打开。</p>
    <div className="sp-dialog-actions">
      <Button onClick={() => setShareOpen(false)}>关闭</Button>
      <Button variant="primary" onClick={copyShareLink}>复制链接</Button>
    </div>
  </Modal>}
  </>;
}
