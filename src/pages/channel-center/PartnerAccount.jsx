import { ArrowLeft, CalendarDays, ChartNoAxesColumnIncreasing, ChevronRight, Clock3, FileText, Hash, History, LockKeyhole, LogOut, Phone, ShieldCheck, UserRound, Wallet } from "lucide-react";
import { useEffect, useRef } from "react";
import "./partner-account.css";

const amount = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2 });
const actions = [
  { view: "withdrawals", title: "提现记录", Icon: History, tone: "green" },
  { view: "bills", title: "佣金账单", Icon: FileText, tone: "blue" },
  { view: "agreement", title: "推广协议", Icon: ShieldCheck, tone: "purple" },
  { view: "privacy", title: "隐私政策", Icon: LockKeyhole, tone: "gold" },
  { view: "logout", title: "退出登录", Icon: LogOut, tone: "red" },
];

function WalletAmount({ value }) {
  return <span className="pc-money"><span className="pc-money-symbol">¥</span>{amount.format(value)}</span>;
}

export default function PartnerAccount({ data, onOpen, onLogout }) {
  const metrics = [
    ["待结算", data.pending, Clock3],
    ["本月收益", data.month.commission, CalendarDays],
    ["累计收益", data.totalCommission, ChartNoAxesColumnIncreasing],
  ];

  return (
    <div className="pc-account">
      <header className="pc-account-profile">
        <span className="pc-account-avatar"><UserRound size={34} strokeWidth={1.55} aria-hidden="true" /></span>
        <div className="pc-account-identity">
          <h1>{data.nickname || data.name}</h1>
          <p className="pc-account-contact">
            <span><Hash size={13} strokeWidth={1.6} aria-hidden="true" />渠道号 {data.code}</span>
            <span><Phone size={13} strokeWidth={1.6} aria-hidden="true" />{data.loginPhone || data.phone}</span>
          </p>
        </div>
      </header>

      <section className="pc-account-wallet" aria-label="佣金钱包">
        <h2><Wallet size={16} strokeWidth={1.7} aria-hidden="true" />可体现金额</h2>
        <div className="pc-account-balance">
          <strong><WalletAmount value={data.available} /></strong>
          <button type="button" className="pc-account-payout" disabled={(data.withdrawalLimit ?? data.available) < 1}
            onClick={() => onOpen("withdraw")}>
            马上提现 <ChevronRight size={15} aria-hidden="true" />
          </button>
        </div>
        <dl className="pc-account-wallet-metrics">
          {metrics.map(([label, value, Icon]) => (
            <div key={label}><dt><Icon size={13} strokeWidth={1.65} aria-hidden="true" />{label}</dt><dd><WalletAmount value={value} /></dd></div>
          ))}
        </dl>
      </section>

      <section className="pc-account-actions" aria-label="账户服务">
        {actions.map(({ view, title, Icon, tone }) => (
          <button key={view} className="pc-account-action" type="button" onClick={view === "logout" ? onLogout : () => onOpen(view)}>
            <span className="pc-account-action-icon" data-tone={tone}><Icon size={19} strokeWidth={1.7} aria-hidden="true" /></span>
            <span>{title}</span>
            {view === "withdrawals" && <span className="pc-account-action-count">{data.withdrawals.length} 笔</span>}
            <ChevronRight className="pc-account-action-arrow" size={17} aria-hidden="true" />
          </button>
        ))}
      </section>
    </div>
  );
}

export function PartnerServicePage({ title, titleIcon, aside, onClose, children }) {
  const heading = useRef(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [title]);

  return (
    <main className="cc-shell pc-service-page">
      <header className="pc-service-header" data-has-aside={Boolean(aside) || undefined}>
        <button type="button" aria-label="返回" className="pc-service-back" onClick={onClose}><ArrowLeft size={21} aria-hidden="true" /></button>
        <h1 ref={heading} tabIndex={-1}>{titleIcon}{title}</h1>
        {aside}
      </header>
      <div className="cc-content pc-service-body">{children}</div>
    </main>
  );
}
