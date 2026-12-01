import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button, Modal } from '../design-preview/components.jsx';
import { proxyOrderCopy, proxyPayLink } from './proxy-pay.js';
import './payment-flow.css';

const money = new Intl.NumberFormat('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function invitationText(order, link) {
  const action = order.kind === 'membership' ? '会员开通' : '充值';
  return `我是你的好友${order.inviter}，正在进行数愈Kgcure的${action}，邀请你来帮我代付：${link}`;
}

export function ProxyInviteDialog({ order, onClose, onToast }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const messageRef = useRef(null);
  const timerRef = useRef(null);
  const link = proxyPayLink(order);
  const copy = proxyOrderCopy(order);
  const message = invitationText(order, link);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function selectMessage() {
    const node = messageRef.current;
    if (!node) return;
    const range = document.createRange();
    range.selectNodeContents(node);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  async function copyInvitation() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setFailed(false);
      onToast?.('邀请文案已复制，可发送给好友');
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2400);
    } catch {
      setFailed(true);
      selectMessage();
      onToast?.('请选中已复制的邀请文案');
    }
  }

  return <Modal
    title="邀请好友代付"
    className="proxy-invite-dialog"
    onClose={onClose}
    footer={<Button variant="primary" className="proxy-send-button" onClick={copyInvitation}>
      {copied ? <Check size={16} aria-hidden="true"/> : <Copy size={16} aria-hidden="true"/>}
      {copied ? '已复制，发送给好友' : '复制链接发送给好友'}
    </Button>}
  >
    <section className="proxy-invite-bill" aria-label="代付账单">
      <div className="proxy-invite-bill-head"><span>代付账单</span><span className="proxy-invite-stamp">待支付</span></div>
      <div className="proxy-invite-bill-rows">
        <div><span>代付项目</span><strong>{copy.itemLabel}</strong></div>
        <div><span>到账账号</span><strong>{order.inviter} · 数愈账号</strong></div>
      </div>
      <div className="proxy-invite-total">
        <div className="proxy-invite-total-copy">
          <span>应付金额</span>
          <p className="proxy-invite-caption">好友打开链接后自行选择支付方式</p>
        </div>
        <strong><span className="proxy-invite-currency">¥</span>{money.format(order.amount)}</strong>
      </div>
    </section>

    <div className="proxy-invite-copy-block">
      <div className="proxy-invite-copy" ref={messageRef} role="textbox" aria-readonly="true" aria-label="邀请文案" tabIndex={-1} onClick={selectMessage}>
        {message.slice(0, message.length - link.length)}
        <span className="proxy-invite-link">{link}</span>
      </div>
      {failed ? <p className="proxy-invite-fallback" role="status">浏览器未授权自动复制，文案已为您选中，请按 ⌘C 复制。</p> : null}
    </div>
  </Modal>;
}
