import { useEffect, useState } from 'react';
import { Modal, Button } from '../design-preview/components.jsx';
import './bind-phone.css';

const DEMO_CODE = '123456';
const RESEND_SECONDS = 60;

const maskPhone = value => value.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2');

export function BindPhoneModal({ onClose, onSuccess, onToast }) {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [sentTo, setSentTo] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!countdown) return;
    const timer = window.setTimeout(() => setCountdown(value => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [countdown]);

  function sendCode() {
    if (countdown) return;
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      setError({ field: 'phone', message: '请输入正确的 11 位手机号。' });
      return;
    }
    setError(null);
    setCode('');
    setSentTo(maskPhone(phone));
    setCountdown(RESEND_SECONDS);
    onToast?.(`验证码已发送至 ${maskPhone(phone)}，演示码 ${DEMO_CODE}`);
  }

  function confirm() {
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      setError({ field: 'phone', message: '请输入正确的 11 位手机号。' });
      return;
    }
    if (!sentTo) {
      setError({ field: 'code', message: '请先获取验证码。' });
      return;
    }
    if (code !== DEMO_CODE) {
      setError({ field: 'code', message: '验证码不正确，请重新输入。' });
      return;
    }
    onSuccess(maskPhone(phone));
  }

  return <Modal title="为了账户安全请绑定手机号" className="bind-phone-modal" onClose={onClose}>
    <div className="bind-phone-fields">
      <input className={`bind-phone-input${error?.field === 'phone' ? ' is-invalid' : ''}`} name="phone" type="tel"
        inputMode="numeric" autoComplete="tel" aria-label="手机号" placeholder="请输入手机号" maxLength={11} value={phone}
        onChange={event => { setPhone(event.target.value.replace(/\D/g, '').slice(0, 11)); if (error?.field === 'phone') setError(null); }}
        onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); sendCode(); } }}
        aria-invalid={error?.field === 'phone' || undefined} />
      <div className={`bind-phone-control${error?.field === 'code' ? ' is-invalid' : ''}`}>
        <input name="verificationCode" type="text" inputMode="numeric" autoComplete="one-time-code" aria-label="验证码"
          placeholder={sentTo ? `已发送至 ${sentTo}` : '请输入验证码'} maxLength={6} value={code}
          onChange={event => { setCode(event.target.value.replace(/\D/g, '').slice(0, 6)); if (error?.field === 'code') setError(null); }}
          onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); confirm(); } }}
          aria-invalid={error?.field === 'code' || undefined} />
        <button type="button" className="bind-phone-action" onClick={sendCode} disabled={countdown > 0}>
          {countdown ? `${countdown}s 后重发` : sentTo ? '重新获取' : '获取验证码'}
        </button>
      </div>
      {error && <small className="bind-phone-error" role="alert">{error.message}</small>}
    </div>
    <div className="sp-dialog-actions">
      <span className="bind-phone-footnote">绑定后可通过手机号登录</span>
      <Button onClick={onClose}>取消</Button>
      <Button variant="primary" onClick={confirm}>确认绑定</Button>
    </div>
  </Modal>;
}

