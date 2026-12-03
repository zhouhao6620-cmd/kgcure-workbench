import { useEffect, useRef, useState } from 'react';
import { Check, ClipboardCheck, Cpu, Layers3, Link2, Monitor } from 'lucide-react';
import { capabilityById, capabilityPath, hasPreviewDetail } from '../content/catalog.js';
import { capabilitySharePath } from '../content/capability-share.js';
import { useRouter } from '../router.jsx';
import { sitePath } from '../site-path.js';
import { InstitutionReel } from './portal/InstitutionReel.jsx';
import { PortalLaptop } from './portal/PortalLaptop.jsx';
import './capability-share.css';

const features = [
  { icon: Layers3, title: '科研AI能力集' },
  { icon: Cpu, title: '开箱即用零配置' },
  { icon: ClipboardCheck, title: '科研场景验证' },
];

function DesktopIllustration() {
  return <div className="cs-illustration">
    <PortalLaptop>
      <div className="cs-device-display">
        <Monitor className="cs-screen-icon" strokeWidth={1.45} aria-hidden="true"/>
        <p className="cs-screen-note"><span>推荐使用PC电脑打开工作台</span><span>科研任务完成效果更佳</span></p>
      </div>
    </PortalLaptop>
  </div>;
}

function InstitutionWall() {
  return <section className="cs-network" aria-label="生态伙伴">
    <InstitutionReel rows={3}/>
  </section>;
}

function CapabilitySharePage({ item }) {
  const [copyState, setCopyState] = useState('idle');
  const manualLink = useRef(null);
  const link = item && window.location.origin + sitePath(capabilitySharePath(item));

  useEffect(() => {
    const title = document.title;
    document.title = item ? `${item.name} · 数愈 KGcure` : '分享链接 · 数愈 KGcure';
    const viewport = document.querySelector('meta[name="viewport"]');
    const content = viewport?.content;
    if (viewport) viewport.content = `${content}, viewport-fit=cover`;
    return () => {
      document.title = title;
      if (viewport) viewport.content = content;
    };
  }, [item]);

  useEffect(() => {
    if (copyState === 'manual' && manualLink.current) {
      manualLink.current.focus({ preventScroll: true });
      manualLink.current.select();
    }
  }, [copyState]);

  useEffect(() => {
    if (copyState !== 'copied') return;
    const timer = window.setTimeout(() => setCopyState('idle'), 2500);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopyState('copied');
    } catch {
      if (copyState === 'manual') manualLink.current?.select();
      setCopyState('manual');
    }
  }

  return <div className="cs-page" data-valid={Boolean(item)} data-copy-state={copyState}>
    <main className="cs-content">
      <header className="cs-branding">
        <span className="cs-brand" role="img" aria-label="数愈 KGcure"/>
        <p>一站式AI学术科研工作台</p>
      </header>
      {item ? <>
        <h1 className="sr-only">{item.name}</h1>
        <DesktopIllustration/>
        <ul className="cs-features" aria-label="平台亮点">
          {features.map(({ icon: Icon, title }) => <li key={title}>
            <Icon aria-hidden="true" strokeWidth={1.65}/><span>{title}</span>
          </li>)}
        </ul>
        <InstitutionWall/>
      </> : <section className="cs-missing"><h1>分享链接不可用</h1><p>请向分享者获取新的链接。</p></section>}
    </main>
    {item && <footer className="cs-dock">
      <div className="cs-dock-content">
        <p className="cs-copy-feedback" role="status">
          {copyState === 'copied' ? '链接已复制' : copyState === 'manual' ? '请长按下方链接，手动复制。' : ''}
        </p>
        {copyState === 'manual' && <input className="cs-manual-link" ref={manualLink} value={link} readOnly aria-label="分享链接"/>}
        <p className="cs-copy-guide" id="cs-copy-guide">复制链接发送给微信</p>
        <button type="button" className="cs-copy" aria-describedby="cs-copy-guide" onClick={copyLink}>
          {copyState === 'copied' ? <Check size={19} aria-hidden="true"/> : <Link2 size={19} aria-hidden="true"/>}
          复制链接PC浏览器打开
        </button>
      </div>
    </footer>}
  </div>;
}

export function CapabilityShareEntry() {
  const { query, navigate } = useRouter();
  const item = capabilityById(query.get('id'));
  const sharedItem = item?.kind === query.get('kind') && hasPreviewDetail(item) ? item : null;
  const desktopPath = sharedItem && query.get('preview') !== 'mobile'
    && !window.matchMedia('(max-width: 767px), (hover: none) and (pointer: coarse)').matches
    ? capabilityPath(sharedItem) : null;

  useEffect(() => {
    if (desktopPath) navigate(desktopPath, { replace: true });
  }, [desktopPath, navigate]);

  return desktopPath ? null : <CapabilitySharePage key={sharedItem?.id ?? 'missing'} item={sharedItem}/>;
}
