import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronRight, ShieldCheck, X } from 'lucide-react';
import { sitePath } from '../site-path.js';
import { proxyOrderCopy } from './proxy-pay.js';
import './payment-flow.css';

const money = new Intl.NumberFormat('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const PAY_METHODS = [
  { id: 'wechat', name: '微信支付', note: '推荐使用', logo: '/payment/wechat-pay.png' },
  { id: 'alipay', name: '支付宝', note: '安全快捷', logo: '/payment/alipay.png' },
];

function readOrder() {
  const params = new URLSearchParams(window.location.search);
  const kind = params.get('kind') === 'membership' ? 'membership' : 'recharge';
  return {
    kind,
    inviter: params.get('inviter') || '周浩',
    amount: Math.max(0, Number(params.get('amount')) || 0),
    points: Math.max(0, Number(params.get('points')) || 0),
    plan: params.get('plan') || 'Plus',
    months: Math.max(1, Number(params.get('months')) || 1),
  };
}

export function ProxyPay() {
  const [order] = useState(readOrder);
  const [step, setStep] = useState('invite');
  const [method, setMethod] = useState(null);
  const sheetRef = useRef(null);
  const copy = proxyOrderCopy(order);
  const provider = PAY_METHODS.find(item => item.id === method) || null;
  const arrival = order.kind === 'membership' ? '开通' : '充值';

  useEffect(() => {
    const previous = document.title;
    document.title = '代付 · KGcure';
    return () => { document.title = previous; };
  }, []);

  useEffect(() => {
    if (step === 'invite') return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    sheetRef.current?.focus();
    function onKey(event) { if (event.key === 'Escape') setStep('invite'); }
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [step]);

  function chooseProvider(id) {
    setMethod(id);
    setStep('qr');
  }

  const open = step !== 'invite';

  return <main className="ipay-page">
    <div className="ipay-shell">
      <div className="ipay-logo-plate">
        <span className="ipay-logo" role="img" aria-label="KGcure"/>
        <span className="ipay-logo-note">一站式AI学术科研工作台</span>
      </div>

      <header className="ipay-hero">
        <span className="ipay-avatar" aria-hidden="true"><img src={sitePath('/design-preview/account-avatar.jpg')} alt=""/></span>
        <h1>{order.inviter}</h1>
        <p>你的好友邀请你，帮忙支付账单</p>
      </header>

      <section className="ipay-bill" aria-label="代付账单">
        <div className="ipay-bill-head">
          <span>代付账单</span>
          <span className="ipay-stamp">待支付</span>
        </div>
        <div className="ipay-bill-rows">
          <div><span>代付项目</span><strong>{copy.itemLabel}</strong></div>
          <div><span>到账账号</span><strong>{order.inviter} · 数愈账号</strong></div>
        </div>
        <div className="ipay-bill-total">
          <div className="ipay-bill-total-copy">
            <span>应付金额</span>
            <p className="ipay-bill-note">请核实好友代付信息，代付成功后将实时到账</p>
          </div>
          <strong><span className="ipay-currency">¥</span>{money.format(order.amount)}</strong>
        </div>
      </section>

      <button type="button" className="ipay-cta" onClick={() => setStep('methods')}>
        马上为 TA 代付
        <span className="ipay-cta-arrow" aria-hidden="true"><ArrowRight size={17} strokeWidth={2.2}/></span>
      </button>

    </div>

    {open && <div className="ipay-overlay" onMouseDown={event => { if (event.target === event.currentTarget) setStep('invite'); }}>
      <section className="ipay-sheet" ref={sheetRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={step === 'methods' ? '选择支付方式' : step === 'qr' ? '扫码支付' : '代付成功'}>
        {step === 'methods' && <>
          <header className="ipay-sheet-head">
            <div><h2>选择支付方式</h2><p>代付人无需登录，支付后自动到账</p></div>
            <button type="button" className="ipay-sheet-close" aria-label="关闭" onClick={() => setStep('invite')}><X size={18}/></button>
          </header>
          <div className="ipay-method-list">
            {PAY_METHODS.map(item => <button key={item.id} type="button" className="ipay-method" data-method={item.id} onClick={() => chooseProvider(item.id)}>
              <img src={sitePath(item.logo)} width="36" height="36" alt=""/>
              <span className="ipay-method-copy"><strong>{item.name}</strong><small>{item.note} · 支付 ¥{money.format(order.amount)}</small></span>
              <ChevronRight size={17} aria-hidden="true"/>
            </button>)}
          </div>
          <p className="ipay-sheet-safe"><ShieldCheck size={14} aria-hidden="true"/>支付由持牌支付机构处理，数愈不保存你的支付信息</p>
          <button type="button" className="ipay-sheet-cancel" onClick={() => setStep('invite')}>暂不代付</button>
        </>}

        {step === 'qr' && <>
          <header className="ipay-sheet-head ipay-qr-head">
            <button type="button" className="ipay-sheet-back" onClick={() => setStep('methods')}><ArrowLeft size={15} aria-hidden="true"/>更换方式</button>
            <span className="ipay-waiting">等待支付</span>
          </header>
          <div className="ipay-qr"><img src={sitePath('/design-preview/wechat-demo-qr.svg')} alt={`${provider?.name || '微信支付'}二维码示意`}/></div>
          <h2 className="ipay-qr-title">使用{provider?.name || '微信支付'}扫码</h2>
          <p className="ipay-qr-amount"><span className="ipay-currency">¥</span>{money.format(order.amount)}</p>
          <p className="ipay-qr-meta">{copy.itemLabel} · 支付给{order.inviter}</p>
          <p className="ipay-qr-tip">支付完成后本页自动更新。二维码为原型示意，不会发起真实扣款。</p>
          <button type="button" className="ipay-demo" onClick={() => setStep('paid')}>原型演示：模拟支付成功</button>
        </>}

        {step === 'paid' && <div className="ipay-paid" role="status">
          <span className="ipay-paid-icon" aria-hidden="true"><Check size={26} strokeWidth={2.3}/></span>
          <h2>代付成功</h2>
          <p className="ipay-paid-amount"><span className="ipay-currency">¥</span>{money.format(order.amount)}</p>
          <p className="ipay-paid-copy">已自动{arrival}到{order.inviter}的账号</p>
          <div className="ipay-paid-meta">
            <div><span>代付项目</span><strong>{copy.itemLabel}</strong></div>
            <div><span>支付方式</span><strong>{provider?.name || '微信支付'}</strong></div>
          </div>
          <button type="button" className="ipay-paid-done" onClick={() => setStep('invite')}>完成</button>
          <button type="button" className="ipay-demo" onClick={() => { setStep('invite'); setMethod(null); }}>原型演示：重新查看初始状态</button>
        </div>}
      </section>
    </div>}
  </main>;
}
