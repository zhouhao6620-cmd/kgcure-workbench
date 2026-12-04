import { useEffect, useId, useRef, useState } from "react";
import { CircleAlert, Clock3, Coins, Download, FileCheck, FileText, History, Lock, ShieldCheck, Wallet, X } from "lucide-react";
import legal from "./legal.json";
import { formatMinute, formatMoney } from "./data.js";
import { PartnerServicePage } from "./PartnerAccount.jsx";
import PartnerRecordStatus from "./PartnerRecordStatus.jsx";
import PartnerEmptyRecords from "./PartnerEmptyRecords.jsx";

function Modal({ title, subtitle, Icon, tone, className = "", children, onClose }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const current = ref.current;
    const previouslyFocused = document.activeElement;
    current.showModal();
    return () => {
      current.close();
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog ref={ref} className={`cc-dialog ${className}`} aria-labelledby={titleId} onCancel={event => { event.preventDefault(); onClose(); }}>
      <div className="cc-dialog-header">
        <div className="cc-dialog-heading">
          {Icon && <span className={`cc-dialog-icon${tone ? ` cc-dialog-icon-${tone}` : ""}`}><Icon size={16} /></span>}
          <div><h3 id={titleId}>{title}</h3>{subtitle && <p>{subtitle}</p>}</div>
        </div>
        <button className="cc-icon-button" type="button" aria-label="关闭" onClick={onClose}><X size={16} /></button>
      </div>
      {children}
    </dialog>
  );
}

const legalTags = { title: "h4", heading: "h4", subheading: "h5" };

export function ChannelLegal({ initialTab, onClose }) {
  const [tab, setTab] = useState(initialTab);
  const isAgreement = tab === "agreement";
  return (
    <Modal onClose={onClose} title={isAgreement ? "渠道推广协议" : "隐私保护政策"} Icon={isAgreement ? FileCheck : Lock} className="cc-legal-dialog">
      <div className="cc-legal-tabs" aria-label="渠道协议文件">
        <button type="button" aria-pressed={isAgreement} onClick={() => setTab("agreement")}><FileCheck size={16} />推广协议</button>
        <button type="button" aria-pressed={!isAgreement} onClick={() => setTab("privacy")}><ShieldCheck size={16} />隐私政策</button>
      </div>
      <article className="cc-legal-text" key={tab} aria-label={legal[tab][0].text} tabIndex={0}>
        {legal[tab].map(({ kind, text }, index) => {
          const Tag = legalTags[kind] || "p";
          return <Tag className={`cc-legal-${kind}`} key={index}>{text}</Tag>;
        })}
      </article>
      <div className="cc-legal-footer"><button className="cc-primary" type="button" onClick={onClose}>{isAgreement ? "已阅读并同意合作协议" : "已阅读并了解隐私政策"}</button></div>
    </Modal>
  );
}

function PartnerWithdrawalRecord({ record }) {
  const details = [
    { label: "申请时间", value: formatMinute(record.date), Icon: Clock3 },
    { label: "打款凭证", value: record.voucher || "—", Icon: FileCheck },
    { label: "收款账号", value: record.payee ? `${record.account || "—"}（${record.payee}）` : record.account || "—", Icon: Wallet },
  ];
  if (record.reason) details.push({ label: "失败原因", value: record.reason, Icon: CircleAlert, error: true });

  return (
    <article className="cc-record-card pc-withdraw-record">
      <header className="cc-record-header">
        <strong className="pc-withdraw-record-amount"><span className="pc-money-symbol">¥</span>{formatMoney(record.amount).slice(1)}</strong>
        <PartnerRecordStatus state={record.status} />
      </header>
      <dl className="pc-withdraw-record-details">
        {details.map(({ label, value, Icon, error }) => (
          <div key={label} data-error={error}>
            <dt><Icon size={13} strokeWidth={1.65} aria-hidden="true" />{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

export function ChannelRecords({ type, data, onClose, page = false }) {
  const isBills = type === "bills";
  const records = isBills ? data.bills : data.withdrawals;
  const Surface = page ? PartnerServicePage : Modal;
  return (
    <Surface title={page ? (isBills ? "佣金账单" : "提现记录") : (isBills ? "月度佣金账单" : "提现记录明细")}
      Icon={isBills ? FileText : History} tone={isBills ? null : "green"} onClose={onClose}>
      <div className="cc-record-list">
        {!records.length && (page ? <PartnerEmptyRecords /> : <div className="cc-empty">{isBills ? "暂无佣金账单" : "暂无提现记录"}</div>)}
        {isBills && records.map(record => (
          <div className="cc-record-card" key={record.month}>
            <div className="cc-record-header"><strong>{record.month}</strong><span className="cc-badge cc-badge-green">{record.orderCount} 笔订单</span></div>
            <div><span className="cc-record-code">当前渠道 {data.code}</span></div>
            <div className="cc-record-values">
              <div><span>有效充值总额</span><strong>{formatMoney(record.totalRecharge)}</strong></div>
              <div><span>我的分佣</span><strong className="cc-accent">{formatMoney(record.commission)}</strong></div>
            </div>
          </div>
        ))}
        {!isBills && records.map(record => page ? <PartnerWithdrawalRecord key={record.id} record={record} /> : (
          <div className="cc-record-card" key={record.id}>
            <div className="cc-record-header"><strong>{formatMoney(record.amount)}</strong><span className={`cc-badge ${record.status === "已到账" ? "cc-badge-green" : record.reason ? "cc-badge-red" : "cc-badge-amber"}`}>{record.status}</span></div>
            <div className="cc-record-details">
              <div>申请时间: {formatMinute(record.date)}</div><div>打款凭证: {record.voucher || "--"}</div>
              <div>收款账号: {record.account || "--"} ({record.payee || "--"})</div>
              {record.reason && <div className="cc-accent">失败原因: {record.reason}</div>}
            </div>
          </div>
        ))}
      </div>
      {!page && <button type="button" className="cc-secondary" onClick={onClose}>关闭</button>}
    </Surface>
  );
}

export function ChannelWithdrawal({ data, onSubmit, onClose, page = false }) {
  const limit = data.withdrawalLimit ?? data.available;
  const [name, setName] = useState(data.contact);
  const [account, setAccount] = useState("");
  const [amount, setAmount] = useState(limit.toFixed(2));
  const [error, setError] = useState("");
  const Surface = page ? PartnerServicePage : Modal;

  function submit(event) {
    event.preventDefault();
    const value = Number(amount);
    if (!/^\d+(\.\d{1,2})?$/.test(amount) || value <= 0) return setError("请输入合法的提现金额");
    if (value < 1) return setError("最低提现金额为 ¥1.00");
    if (value > limit) return setError(`提现金额不能超过 ${formatMoney(limit)}`);
    if (!account.trim()) return setError("请输入支付宝账号");
    if (!name.trim()) return setError("请输入支付宝实名认证姓名");
    onSubmit({ amount: value, payeeName: name.trim(), accountNo: account.trim() });
  }

  const amountField = (
    <div className="cc-withdraw-field">
      <div className="cc-withdraw-label"><label htmlFor="cc-amount">{page ? "提现金额" : "提现金额 (元)"}</label><span>可申请 {formatMoney(limit)}</span></div>
      <div className="cc-withdraw-amount"><span aria-hidden="true">¥</span>
        <input id="cc-amount" inputMode="decimal" type="number" min="1" max={limit} step="0.01" value={amount} onChange={event => setAmount(event.target.value)} />
        <button type="button" onClick={() => setAmount(limit.toFixed(2))}>全部提现</button>
      </div>
    </div>
  );

  return (
    <Surface title={page ? "马上提现" : "申请佣金提现"} onClose={onClose} Icon={Wallet}>
      <form className={page ? "cc-withdraw-form pc-withdraw-form" : "cc-withdraw-form"} onSubmit={submit} noValidate>
        {page ? amountField : <div className="cc-method"><span>提现方式</span><strong>支付宝（免手续费）</strong></div>}
        <div className="cc-withdraw-field"><label htmlFor="cc-payee">支付宝实名认证姓名</label><input id="cc-payee" autoComplete="off" value={name} placeholder="如：林华" onChange={event => setName(event.target.value)} /></div>
        <div className="cc-withdraw-field"><label htmlFor="cc-pay-account">支付宝账号（手机号/邮箱）</label><input id="cc-pay-account" autoComplete="off" value={account} placeholder="如：13800138000 或 lin@example.com" onChange={event => setAccount(event.target.value)} /></div>
        {!page && amountField}
        {error && <p className="cc-field-error cc-form-error" role="alert"><CircleAlert size={16} />{error}</p>}
        <div className="cc-withdraw-note"><p>提交后，申请金额会转入「提现中」。</p><p>打款到账后记为「已提现」。审核失败时，金额退回可提现余额。</p></div>
        <div className="cc-dialog-actions"><button className="cc-outline" type="button" onClick={onClose}>取消</button><button className="cc-primary" type="submit"><Coins size={16} />确认申请提现</button></div>
      </form>
    </Surface>
  );
}

export function downloadAsset(url, filename) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.hidden = true;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
}

export function PosterDialog({ asset, onClose, onNotify }) {
  return (
    <Modal title="专属科研推广海报" subtitle={`当前模板：${asset.posterTemplateName}`} className="cc-poster-dialog" onClose={onClose}>
      <div className="cc-poster-preview"><iframe src={asset.posterUrl} title="专属推广海报预览" sandbox="allow-same-origin" /></div>
      <div className="cc-dialog-actions"><button className="cc-outline" type="button" onClick={onClose}>取消</button>
        <a className="cc-primary cc-download" href={asset.posterImageUrl} download={`${asset.id}-poster.png`} onClick={() => onNotify(`海报已保存（${asset.posterTemplateName}）`)}><Download size={16} />保存海报为图片</a></div>
    </Modal>
  );
}
