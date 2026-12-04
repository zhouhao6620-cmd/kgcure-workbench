import { ArrowRight, CircleAlert, Lock, Phone, ShieldCheck, Sparkles, X } from "lucide-react";
import { useChannelLogin } from "./useChannelLogin.js";

export default function ChannelLogin({ onLogin, onLegal, onNotify }) {
  const { phone, code, consent, setConsent, errors, remaining, phoneInput, codeInput, requestCode, submit, updatePhone, updateCode } = useChannelLogin({ onLogin, onNotify });

  return (
    <div className="cc-login">
      <div className="cc-login-body">
        <div>
          <div className="cc-login-brand"><Sparkles size={16} />数愈医学科研 AI · 渠道伙伴中心</div>
          <h1>渠道合作伙伴登录</h1>
          <p className="cc-login-hint">无需密码，使用签约预留手机号及短信验证码即可极速登录</p>
        </div>
        <form className="cc-login-form" onSubmit={submit} noValidate>
          <div className="cc-login-field">
            <label htmlFor="channel-phone">手机号码</label>
            <div className="cc-phone-input">
              <span className="cc-phone-prefix"><Phone size={16} />+86</span>
              <input id="channel-phone" ref={phoneInput} type="tel" inputMode="numeric" value={phone}
                autoComplete="off" maxLength={11} placeholder="请输入合作方签约手机号" aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "cc-phone-error" : undefined} onChange={event => updatePhone(event.target.value)} />
              {phone && <button type="button" className="cc-clear" aria-label="清空手机号" onClick={() => { updatePhone(""); phoneInput.current.focus(); }}><X size={16} /></button>}
            </div>
            {errors.phone && <p className="cc-field-error" id="cc-phone-error" role="alert"><CircleAlert size={16} />{errors.phone}</p>}
          </div>
          <div className="cc-login-field">
            <label htmlFor="channel-code">短信验证码</label>
            <div className="cc-code-input">
              <Lock size={16} aria-hidden="true" />
              <input id="channel-code" ref={codeInput} inputMode="numeric" autoComplete="off" maxLength={6} value={code}
                placeholder="请输入6位验证码" aria-invalid={Boolean(errors.code)} aria-describedby={errors.code ? "cc-code-error" : undefined}
                onChange={event => updateCode(event.target.value)} />
              <button type="button" disabled={remaining > 0} onClick={requestCode}>{remaining ? `${remaining}s 后重发` : "获取验证码"}</button>
            </div>
            {errors.code && <p className="cc-field-error" id="cc-code-error" role="alert"><CircleAlert size={16} />{errors.code}</p>}
          </div>
          {errors.form && <p className="cc-field-error cc-form-error" role="alert"><CircleAlert size={16} />{errors.form}</p>}
          <div className="cc-consent">
            <input id="channel-legal-consent" type="checkbox" checked={consent} aria-label="我已阅读并同意推广协议与隐私政策" onChange={event => setConsent(event.target.checked)} />
            <span><label htmlFor="channel-legal-consent">我已阅读并同意</label>
              <button type="button" onClick={() => onLegal("agreement")}>《数愈渠道合作伙伴推广协议》</button>与
              <button type="button" onClick={() => onLegal("privacy")}>《隐私政策》</button>
            </span>
          </div>
          <button type="submit" className="cc-primary cc-login-submit">立即登录渠道中心<ArrowRight size={16} /></button>
        </form>
      </div>
      <footer className="cc-login-footer">
        <p><ShieldCheck size={16} />数愈科技 · 企业级数据加密与结算保障</p>
        <p>登录后将直接进入您当前签约的合作渠道。</p>
      </footer>
    </div>
  );
}
