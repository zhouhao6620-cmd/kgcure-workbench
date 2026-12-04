import {
  ChevronRight,
  Coins,
  Copy,
  FileText,
  History,
  LogOut,
  ShieldCheck,
  Smartphone,
  User,
  Wallet,
} from 'lucide-react';
import { formatMinute } from './data.js';
import './channel-partner.css';

const amountFormat = new Intl.NumberFormat('zh-CN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const balanceMetrics = [
  { key: 'available', title: '可提现佣金', hint: '随时支持申请' },
  { key: 'withdrawing', title: '提现中佣金', hint: '财务处理审核中' },
  { key: 'pending', title: '待结算佣金', hint: '观察期确认流水中' },
  { key: 'withdrawn', title: '已提现佣金', hint: '已成功打款到账' },
];

function amountText(value) {
  return `¥${amountFormat.format(Number.isFinite(value) ? value : 0)}`;
}

function AccountAction({ icon: Icon, tone, title, hint, onSelect }) {
  return (
    <button className="cc-account-action" type="button" onClick={() => onSelect?.()}>
      <span className="cc-account-action-icon" data-tone={tone}>
        <Icon size={16} aria-hidden="true" />
      </span>
      <span className="cc-account-action-text">
        <strong>{title}</strong>
        <span>{hint}</span>
      </span>
      <ChevronRight size={16} className="cc-account-action-arrow" aria-hidden="true" />
    </button>
  );
}

export default function ChannelAccount({
  data = {},
  onRules,
  onWithdraw,
  onBills,
  onWithdrawalRecords,
  onLogout,
  onCopy,
}) {
  const { name, code, contact, phone, joinedAt, shareUrl, withdrawals } = data;
  const loginPhone = data.loginPhone || phone;
  const settlementMethod = data.settlementMethod || '支付宝';
  const withdrawalCount = Array.isArray(withdrawals) ? withdrawals.length : 0;

  return (
    <div className="cc-account-page">
      <section className="cc-account-card cc-account-profile" aria-label="合作渠道">
        <div className="cc-account-profile-head">
          <div className="cc-account-identity">
            <span className="cc-account-avatar"><User size={24} aria-hidden="true" /></span>
            <div className="cc-account-identity-text">
              <h2 className="cc-account-name">{name || '渠道信息不可用'}</h2>
              <div className="cc-account-channel-id">
                <span className="cc-account-truncate">Channel ID: {code || '--'}</span>
                {code && (
                  <button
                    className="cc-account-copy"
                    type="button"
                    aria-label="复制 ID"
                    title="复制 ID"
                    disabled={!onCopy}
                    onClick={() => onCopy?.(code, 'Channel ID 已复制')}
                  >
                    <Copy size={12} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
          {(name || code) && <span className="cc-account-status">{data.status || '正常运营'}</span>}
        </div>

        <dl className="cc-account-details">
          <div className="cc-account-detail">
            <dt className="cc-account-detail-label">联系人</dt>
            <dd className="cc-account-detail-value">{contact || '--'}</dd>
          </div>
          <div className="cc-account-detail">
            <dt className="cc-account-detail-label">联系电话</dt>
            <dd className="cc-account-detail-value cc-account-numbers">{phone || '--'}</dd>
          </div>
          <div className="cc-account-detail">
            <dt className="cc-account-detail-label">合作生效时间</dt>
            <dd className="cc-account-detail-value cc-account-date">{formatMinute(joinedAt)}</dd>
          </div>
          <div className="cc-account-detail cc-account-share">
            <dt className="cc-account-detail-label">渠道推广短链</dt>
            <dd className="cc-account-share-value">
              <span className="cc-account-truncate" title={shareUrl || undefined}>{shareUrl || '--'}</span>
              <button
                className="cc-account-copy cc-account-copy-link"
                type="button"
                aria-label="复制渠道推广短链"
                title="复制渠道推广短链"
                disabled={!shareUrl || !onCopy}
                onClick={() => onCopy?.(shareUrl, '渠道推广短链已复制')}
              >
                <Copy size={12} aria-hidden="true" />
              </button>
            </dd>
          </div>
        </dl>
      </section>

      <section className="cc-account-wallet" aria-label="渠道佣金账户">
        <div className="cc-account-wallet-head">
          <h2 className="cc-account-wallet-title">
            <Wallet size={16} aria-hidden="true" />
            渠道佣金账户
          </h2>
          <span className="cc-account-settlement">结算方式: {settlementMethod}</span>
        </div>

        <div className="cc-account-wallet-total">
          <div>
            <span className="cc-account-total-label">累计有效佣金</span>
            <strong className="cc-account-total-value">{amountText(data.totalCommission)}</strong>
          </div>
          <span className="cc-account-total-caption">绑定渠道累计收益</span>
        </div>

        <dl className="cc-account-metrics">
          {balanceMetrics.map(({ key, title, hint }) => (
            <div key={key} className="cc-account-metric" data-balance={key}>
              <dt className="cc-account-metric-title">{title}</dt>
              <dd className="cc-account-metric-value">
                {amountText(data[key])}
                <span className="cc-account-metric-hint">{hint}</span>
              </dd>
            </div>
          ))}
        </dl>

        <dl className="cc-account-commissions" data-has-downline={data.downlineCommission > 0}>
          <div className="cc-account-commission">
            <dt>我的分佣</dt>
            <dd>{amountText(data.ownCommission)}</dd>
          </div>
          {data.downlineCommission > 0 && (
            <div className="cc-account-commission">
              <dt>我的下级分佣</dt>
              <dd>{amountText(data.downlineCommission)}</dd>
            </div>
          )}
        </dl>

        <div className="cc-account-explainer">
          <p>账户核算口径：累计有效佣金 = 可提现 + 待结算 + 提现中 + 已提现</p>
          <p>提现流程：提交后从「可提现」转入「提现中」；打款到账后转入「已提现」；失败退回「可提现」。提现申请由运营后台处理打款。</p>
        </div>

        <div className="cc-account-withdraw-row">
          <button
            className="cc-account-withdraw"
            type="button"
            disabled={!(data.available > 0)}
            onClick={() => onWithdraw?.()}
          >
            <Coins size={16} aria-hidden="true" />
            申请提现（{settlementMethod}到账）
          </button>
        </div>
      </section>

      <section className="cc-account-card cc-account-actions" aria-label="渠道记录及规则">
        <AccountAction
          icon={FileText}
          tone="accent"
          title="佣金账单"
          hint="查看月度结算汇总与结算凭据"
          onSelect={onBills}
        />
        <AccountAction
          icon={History}
          tone="green"
          title="提现记录"
          hint={`历史打款记录 (${withdrawalCount} 笔)`}
          onSelect={onWithdrawalRecords}
        />
        <AccountAction
          icon={ShieldCheck}
          tone="indigo"
          title="渠道合作伙伴推广协议"
          hint="查看引流注册与绑定关系结算规则"
          onSelect={onRules}
        />
      </section>

      <section className="cc-account-card cc-account-session" aria-label="登录账号">
        <div className="cc-account-session-head">
          <div className="cc-account-session-identity">
            <span className="cc-account-action-icon" data-tone="neutral">
              <Smartphone size={16} aria-hidden="true" />
            </span>
            <div className="cc-account-session-text">
              <strong>当前登录手机号</strong>
              <span>{loginPhone || '--'}</span>
            </div>
          </div>
          {loginPhone && <span className="cc-account-status cc-account-session-status">短信验证已通过</span>}
        </div>
        <button className="cc-account-logout" type="button" onClick={() => onLogout?.()}>
          <LogOut size={16} aria-hidden="true" />
          退出登录 / 切换手机号
        </button>
      </section>
    </div>
  );
}
