import { useEffect, useId, useRef } from "react";
import { Lock, Phone, ShieldCheck } from "lucide-react";
import { sitePath } from "../../site-path.js";
import { DEMO_PHONE } from "./data.js";
import legal from "./legal.json";
import "./partner-login.css";

const logoUrl = sitePath("/design-preview/kgcure-logo.png");
const legalTags = { title: "h1", heading: "h2", subheading: "h3" };

function PartnerLogo({ className }) {
  return <span className={className} role="img" aria-label="KGcure" style={{ backgroundImage: `url(${logoUrl})` }} />;
}

export default function PartnerLogin({ onLogin, onLegal }) {
  const id = useId();

  return (
    <main className="partner-center pc-login" aria-labelledby={`${id}-title`}>
      <div className="pc-login-body">
        <header className="pc-login-header">
          <PartnerLogo className="pc-login-logo" />
          <p className="pc-login-tagline">一站式学术科研工作台</p>
          <h1 id={`${id}-title`}>AI科研合伙人</h1>
        </header>

        <form className="pc-login-form" onSubmit={event => { event.preventDefault(); onLogin(); }}>
          <div className="pc-login-field">
            <label htmlFor={`${id}-phone`}>演示手机号</label>
            <div className="pc-login-control">
              <span className="pc-login-prefix"><Phone size={16} aria-hidden="true" />+86</span>
              <input id={`${id}-phone`} type="tel" value={DEMO_PHONE} readOnly />
            </div>
          </div>
          <div className="pc-login-field">
            <label htmlFor={`${id}-code`}>短信验证码</label>
            <div className="pc-login-control">
              <Lock size={16} aria-hidden="true" />
              <input id={`${id}-code`} inputMode="numeric" autoComplete="off" maxLength={6} placeholder="请输入验证码（演示可留空）" />
            </div>
          </div>
          <div className="pc-login-consent">
            <div>
              <button type="button" onClick={() => onLegal("agreement")}>《数愈渠道合作伙伴推广协议》</button>
              与<button type="button" onClick={() => onLegal("privacy")}>《隐私政策》</button>
            </div>
          </div>
          <button className="pc-login-submit" type="submit">马上登录</button>
        </form>
      </div>

      <footer className="pc-login-footer">
        <ShieldCheck size={16} aria-hidden="true" />
        <span>数愈Kgcure · 企业级数据加密与T+1结算保障</span>
      </footer>
    </main>
  );
}

export function PartnerLegalPage({ type, onBack }) {
  const titleId = useId();
  const documentType = type === "privacy" ? "privacy" : "agreement";
  const article = useRef(null);

  useEffect(() => {
    article.current.focus({ preventScroll: true });
  }, [documentType]);

  return (
    <main className="partner-center pc-legal" aria-labelledby={titleId}>
      <header className="pc-legal-header"><PartnerLogo className="pc-legal-logo" /></header>
      <article className="pc-legal-article" ref={article} tabIndex={0} aria-labelledby={titleId} key={documentType}>
        {legal[documentType].map(({ kind, text }, index) => {
          const Tag = legalTags[kind] || "p";
          return <Tag className={`pc-legal-${kind}`} id={kind === "title" ? titleId : undefined} key={index}>{text}</Tag>;
        })}
      </article>
      <footer className="pc-legal-footer">
        <button className="pc-legal-back" type="button" onClick={onBack}>返回推广中心</button>
      </footer>
    </main>
  );
}
