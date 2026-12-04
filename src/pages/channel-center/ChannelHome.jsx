import { useState } from 'react';
import { ChevronRight, Coins, CreditCard, Funnel, Info, UserCheck, Users, Zap } from 'lucide-react';
import ChannelDownline from './ChannelDownline.jsx';
import { formatMinute } from './data.js';
import './channel-home.css';

const ALL = '全部';
const registrationStatuses = [ALL, '未绑定', '已绑定本渠道', '已绑定其他渠道'];
const orderStatuses = [ALL, '交易成功', '部分退款', '已退款'];
const commissionStatuses = [ALL, '待结算', '可结算', '已结算', '已冲销'];

const recordTabs = [
  { key: 'registrations', label: '注册记录', empty: '暂无匹配的注册记录' },
  { key: 'bindings', label: '绑定记录', empty: '暂无绑定记录' },
  { key: 'recharges', label: '充值记录', empty: '暂无匹配的充值记录' },
];

const metrics = [
  { key: 'registrations', label: '注册', Icon: Users, unit: '人' },
  { key: 'bindings', label: '绑定', Icon: UserCheck, unit: '人' },
  { key: 'recharge', label: '有效充值', Icon: CreditCard },
  { key: 'commission', label: '有效佣金', Icon: Coins },
];

const statusTones = {
  未绑定: 'accent',
  已绑定本渠道: 'success',
  已绑定其他渠道: 'danger',
  交易成功: 'success',
  部分退款: 'warning',
  已退款: 'danger',
  待结算: 'warning',
  可结算: 'success',
  已结算: 'success',
  已冲销: 'danger',
};

const avatarColors = ['#155dfc', '#4f39f6', '#009767', '#ff2357', '#dd7400', '#0092b5'];

function numberOrZero(value) {
  return Number.isFinite(value) ? value : 0;
}

function count(value) {
  return numberOrZero(value).toLocaleString('zh-CN');
}

function currency(value, fractionDigits = 2) {
  return `¥${numberOrZero(value).toLocaleString('zh-CN', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })}`;
}

function MetricSection({ title, hint, period, values }) {
  const prefix = period === 'today' ? '今日' : '本月';

  return (
    <section className="cc-home-metrics" data-period={period}>
      <div className="cc-home-section-heading">
        <h2>{title}</h2>
        <span>{hint}</span>
      </div>
      <div className="cc-home-metric-grid">
        {metrics.map(({ key, label, Icon, unit }) => (
          <div className="cc-home-metric" data-metric={key} key={key}>
            <div className="cc-home-metric-label">
              <span>{prefix}{label}</span>
              <span className="cc-home-metric-icon"><Icon size={16} aria-hidden="true" /></span>
            </div>
            <div className="cc-home-metric-value">
              {unit ? count(values?.[key]) : currency(values?.[key])}
              {unit && <span className="cc-home-unit">{unit}</span>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function FilterRow({ label, options, selected, onChange, showIcon = false, dark = false }) {
  return (
    <div className="cc-home-filter" data-dark={dark || undefined} role="group" aria-label={label}>
      <span className="cc-home-filter-label">
        {showIcon && <Funnel size={12} aria-hidden="true" />}
        {label}:
      </span>
      {options.map((option) => (
        <button
          className="cc-home-button cc-home-chip"
          type="button"
          key={option}
          aria-pressed={selected === option}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function StatusBadge({ label, tone = statusTones[label] }) {
  return <span className="cc-home-status" data-tone={tone}>{label || '--'}</span>;
}

function Avatar({ name }) {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) {
    hash = (31 * hash + name.charCodeAt(index)) % 997;
  }

  return (
    <span
      className="cc-home-avatar"
      aria-hidden="true"
      style={{ backgroundColor: avatarColors[hash % avatarColors.length] }}
    >
      {Array.from(name.trim())[0] || '用'}
    </span>
  );
}

function RecordCard({ record, kind }) {
  const recharge = kind === 'recharges';
  const binding = kind === 'bindings';
  const member = String(record.member ?? '');

  return (
    <article className="cc-home-record" data-kind={kind}>
      <div className="cc-home-record-heading">
        <div className="cc-home-record-person">
          <Avatar name={member} />
          <div>
            <div className="cc-home-record-name">
              {recharge ? record.item : member || '--'}
              {recharge && <span className="cc-home-record-rate">我的分佣比例 {record.rate}%</span>}
            </div>
            <div className="cc-home-record-date">{binding && '绑定时间: '}{formatMinute(record.date)}</div>
          </div>
        </div>
        {recharge ? (
          <div className="cc-home-record-badges">
            <StatusBadge label={record.orderStatus} />
            <StatusBadge label={record.commissionStatus} />
          </div>
        ) : (
          <StatusBadge label={binding ? record.source : record.status} tone={binding ? 'success' : undefined} />
        )}
      </div>
      {kind === 'registrations' && (
        <div className="cc-home-record-source">
          <span>注册来源</span>
          <strong>{record.source || '--'}</strong>
        </div>
      )}
      {binding && <div className="cc-home-record-source"><span>开通会员等级</span><strong>{record.memberLevel || '--'}</strong></div>}
      {recharge && (
        <div className="cc-home-recharge-amounts">
          <div><span>实付金额</span><strong>{currency(record.amount)}</strong>{record.netAmount !== record.amount && <span className="cc-home-net">净额: {currency(record.netAmount)}</span>}</div>
          <div><span>分佣比例快照</span><strong>{record.rate}%</strong></div>
          <div><span>当前有效佣金</span><strong>{currency(record.commission)}</strong></div>
        </div>
      )}
    </article>
  );
}

export default function ChannelHome({ data, onRules, onWithdraw }) {
  const [activeTab, setActiveTab] = useState(recordTabs[0]);
  const [registrationStatus, setRegistrationStatus] = useState(ALL);
  const [orderStatus, setOrderStatus] = useState(ALL);
  const [commissionStatus, setCommissionStatus] = useState(ALL);
  const { commissionRate, available, totalCommission, today, month, total } = data ?? {};
  const canWithdraw = numberOrZero(available) > 0;
  const { key: recordKind, empty } = activeTab;

  let records = data?.[recordKind] ?? [];
  if (recordKind === 'registrations' && registrationStatus !== ALL) {
    records = records.filter((record) => record.status === registrationStatus);
  }
  if (recordKind === 'recharges') {
    records = records.filter((record) => (
      (orderStatus === ALL || record.orderStatus === orderStatus)
      && (commissionStatus === ALL || record.commissionStatus === commissionStatus)
    ));
  }

  return (
    <div className="cc-home">
      <section className="cc-home-earnings">
        <div className="cc-home-earnings-heading">
          <h1><Coins size={16} aria-hidden="true" />渠道收益结算</h1>
          <button className="cc-home-button cc-home-rules" type="button" onClick={onRules}>
            归属规则<ChevronRight size={12} aria-hidden="true" />
          </button>
        </div>
        <div className="cc-home-earnings-hero">
          <div>
            <div className="cc-home-earnings-label">累计有效佣金</div>
            <div className="cc-home-earning-total">{currency(totalCommission)}</div>
          </div>
          <div className="cc-home-rate">
            <span>我的分佣比例</span>
            <strong>{numberOrZero(commissionRate)}%</strong>
          </div>
        </div>
        <div className="cc-home-earnings-split">
          <div>
            <span className="cc-home-earnings-label">可提现金额</span>
            <strong>{currency(available)}</strong>
          </div>
          <div>
            <span className="cc-home-earnings-label">本月有效佣金</span>
            <strong>{currency(month?.commission)}</strong>
          </div>
        </div>
        <button className="cc-home-button cc-home-withdraw" type="button" disabled={!canWithdraw} onClick={onWithdraw}>
          <Zap size={16} aria-hidden="true" />申请提现
        </button>
      </section>

      <ChannelDownline downline={data?.downline} />
      <MetricSection title="今日新增" hint="实时更新" period="today" values={today} />
      <MetricSection title="本月累计" hint="当月自然月" period="month" values={month} />

      <section className="cc-home-totals" aria-label="累计数据">
        <div><span>累计注册</span><strong>{count(total?.registrations)} 人</strong></div>
        <div><span>累计绑定</span><strong>{count(total?.bindings)} 人</strong></div>
        <div><span>累计有效充值</span><strong>{currency(total?.recharge, 0)}</strong></div>
      </section>

      <div className="cc-home-attribution">
        <Info size={16} aria-hidden="true" />
        <span>注册来源仅用于统计，收益以最终绑定关系为准。</span>
      </div>

      <section className="cc-home-records" aria-label="渠道记录">
        <div className="cc-home-tabs" role="group" aria-label="记录类型">
          {recordTabs.map((tab) => (
            <button
              className="cc-home-button cc-home-tab"
              type="button"
              key={tab.key}
              aria-pressed={recordKind === tab.key}
              onClick={() => setActiveTab(tab)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {recordKind === 'registrations' && (
          <FilterRow label="状态" options={registrationStatuses} selected={registrationStatus} onChange={setRegistrationStatus} showIcon />
        )}
        {recordKind === 'recharges' && (
          <div className="cc-home-filter-stack">
            <FilterRow label="订单" options={orderStatuses} selected={orderStatus} onChange={setOrderStatus} showIcon dark />
            <FilterRow label="佣金" options={commissionStatuses} selected={commissionStatus} onChange={setCommissionStatus} />
          </div>
        )}

        {records.length > 0 ? (
          <div className="cc-home-record-list">
            {records.map((record) => <RecordCard key={record.id} record={record} kind={recordKind} />)}
          </div>
        ) : (
          <div className="cc-home-empty" role="status">{empty}</div>
        )}
      </section>
    </div>
  );
}
