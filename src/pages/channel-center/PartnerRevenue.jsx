import { useEffect, useId, useRef, useState } from "react";
import { CalendarDays, Check, ChevronDown, Coins, Link2, ListFilter, UserPlus, UserRound, Wallet } from "lucide-react";
import { formatMinute, formatMoney } from "./data.js";
import RecordStatus from "./PartnerRecordStatus.jsx";
import PartnerEmptyRecords from "./PartnerEmptyRecords.jsx";

const rechargeFilters = ["全部", "已结算", "待结算", "已退款", "部分退款"];
const registrationFilters = ["全部", "已注册", "已绑定"];
const detailPeriods = [
  { id: "month", label: "本月", first: 0, last: 0 },
  { id: "previous", label: "上个月", first: 1, last: 1 },
  { id: "quarter", label: "最近三个月", first: 0, last: 2 },
  { id: "half", label: "最近半年", first: 0, last: 5 },
  { id: "year", label: "最近一年", first: 0, last: 11 },
  { id: "all", label: "全部时间" },
];
function count(value = 0) {
  return value.toLocaleString("zh-CN");
}

function monthIndex(date) {
  const [year, month] = date.slice(0, 7).split("-").map(Number);
  return year * 12 + month;
}

export function Money({ value = 0, precise = false }) {
  const digits = precise ? formatMoney(value).slice(1) : value.toLocaleString("zh-CN", { maximumFractionDigits: 2 });
  return <span className="pc-money"><span className="pc-money-symbol">¥</span>{digits}</span>;
}

export function Metric({ label, value, note, Icon }) {
  return <div className="pc-metric"><dt>{Icon && <Icon size={13} strokeWidth={1.7} aria-hidden="true" />}{label}</dt><dd>{value}</dd>{note && <small>{note}</small>}</div>;
}

function RevenueCard({ data, tone }) {
  const { today, month, available, todayOrders, commissionRate } = data;
  return (
    <section className="pc-revenue-card" data-tone={tone} aria-label="收益总览">
      <dl className="pc-revenue-primary">
        <Metric label="今日新增收益" Icon={Coins} value={<Money value={today.commission} />} note={<>分佣比例 <strong>{commissionRate}%</strong></>} />
        <Metric label="本月累计收益" Icon={CalendarDays} value={<Money value={month.commission} />}
          note={available == null ? <>为我贡献 <strong><Money value={month.contribution} /></strong></> : <>可提现 <strong><Money value={available} /></strong></>} />
      </dl>
      <dl className="pc-revenue-secondary">
        <Metric label="今日新增充值" Icon={Wallet} value={<Money value={today.recharge} />} note={"订单笔数 " + count(todayOrders)} />
        <Metric label="今日新增注册" Icon={UserPlus} value={count(today.registrations)} note={<>本月累计 <strong>{count(month.registrations)}</strong></>} />
        <Metric label="今日新增绑定" Icon={Link2} value={count(today.bindings)} note={<>本月累计 <strong>{count(month.bindings)}</strong></>} />
      </dl>
    </section>
  );
}

function maskedName(name) {
  return /^1\d{10}$/.test(name)
    ? name.slice(0, 3) + "****" + name.slice(-4)
    : name.includes("*") ? name : Array.from(name)[0] + "**";
}

function Avatar({ size = 15 }) {
  return <span className="pc-member-icon"><UserRound size={size} aria-hidden="true" /></span>;
}

function Member({ name }) {
  return <span className="pc-member"><Avatar />{maskedName(name)}</span>;
}

function rechargeState(record) {
  if (record.orderStatus === "已退款") return "已退款";
  if (record.orderStatus === "部分退款") return "部分退款";
  return record.commissionStatus === "已结算" ? "已结算" : "待结算";
}

function RechargeCard({ record, channel }) {
  const state = rechargeState(record);
  const time = formatMinute(record.date);
  return (
    <article className="pc-record">
      <header className="pc-record-head">
        <span className="pc-record-order-time">订单时间 <time dateTime={record.date.replace(" ", "T")}>{time}</time></span>
        <span className="pc-record-order-type" data-order-type={record.orderType}>{record.orderType}</span>
      </header>
      <dl className="pc-record-values">
        <Metric label="订单金额" value={<Money value={record.amount} />} />
        <Metric label="分佣比例" value={record.rate + "%"} />
        <Metric label="我的佣金" value={<Money value={record.commission} precise />} />
      </dl>
      <div className="pc-record-customer">
        <div className="pc-record-attribution">
          <Member name={record.member} />
          <span className="pc-record-source">来自 {record.channel || channel}</span>
        </div>
        <RecordStatus state={state} />
      </div>
    </article>
  );
}

function RegistrationCard({ record, channel }) {
  const state = record.status === "已绑定本渠道" ? "已绑定" : "待绑定";
  const time = formatMinute(record.date);
  return (
    <article className="pc-record pc-registration">
      <div className="pc-registration-member">
        <Avatar size={20} />
        <div className="pc-registration-identity">
          <strong>{maskedName(record.member)}</strong>
          <time dateTime={record.date.replace(" ", "T")} aria-label={"注册时间 " + time}>{time}</time>
        </div>
      </div>
      <div className="pc-registration-meta">
        <RecordStatus state={state} />
        <span className="pc-registration-source">来自 {record.channel || channel}</span>
      </div>
    </article>
  );
}

export function RecordFilter({ label, Icon, options, value, open, onToggle, onDismiss, onChange }) {
  const menuId = useId();
  const root = useRef(null);
  const trigger = useRef(null);
  const selection = options.find(option => option.id === value);

  useEffect(() => {
    if (open) root.current.querySelector('[aria-selected="true"]')?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event) {
      if (!root.current?.contains(event.target)) onDismiss();
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open, onDismiss]);

  function closeAndFocus() {
    onDismiss();
    trigger.current?.focus({ preventScroll: true });
  }

  function handleKeys(event) {
    const { key } = event;
    if (key === "Escape" && open) {
      event.preventDefault();
      closeAndFocus();
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) return;
    if (!open) {
      if (key === "ArrowDown" || key === "ArrowUp") {
        event.preventDefault();
        onToggle();
      }
      return;
    }
    event.preventDefault();
    const items = [...root.current.querySelectorAll('[role="option"]')];
    const index = items.indexOf(document.activeElement);
    const next = { ArrowDown: (index + 1) % items.length, ArrowUp: (index - 1 + items.length) % items.length, Home: 0, End: items.length - 1 }[key];
    items[next]?.focus({ preventScroll: true });
  }

  return (
    <div className="pc-record-filter" ref={root} onKeyDown={handleKeys} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) onDismiss();
    }}>
      <button className="pc-filter-trigger" type="button" ref={trigger} onClick={onToggle}
        aria-label={`${label}，${selection.label}`} aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? menuId : undefined}>
        <Icon size={15} strokeWidth={1.7} aria-hidden="true" />
        <span>{selection.label}</span>
        <ChevronDown className="pc-filter-chevron" size={14} aria-hidden="true" />
      </button>
      {open && <div className="pc-filter-menu" id={menuId} role="listbox" aria-label={label}>
        {options.map(option => (
          <button className="pc-filter-option" key={option.id} type="button" role="option" aria-selected={option.id === value}
            tabIndex={option.id === value ? 0 : -1} onClick={() => { onChange(option.id); closeAndFocus(); }}>
            <span>{option.label}</span>{option.id === value && <Check size={15} aria-hidden="true" />}
          </button>
        ))}
      </div>}
    </div>
  );
}

export function useRecordFilterMenus() {
  const [openFilter, setOpenFilter] = useState(null);
  return {
    filterControls: id => ({
      open: openFilter === id,
      onToggle: () => setOpenFilter(current => current === id ? null : id),
      onDismiss: () => setOpenFilter(current => current === id ? null : current),
    }),
    closeFilters: () => setOpenFilter(null),
  };
}

export default function PartnerRevenue({ data, onAccount, tone }) {
  const [tab, setTab] = useState("recharges");
  const [filter, setFilter] = useState("全部");
  const [period, setPeriod] = useState("month");
  const { filterControls, closeFilters } = useRecordFilterMenus();
  const isRecharge = tab === "recharges";
  const filters = isRecharge ? rechargeFilters : registrationFilters;
  const range = detailPeriods.find(option => option.id === period);
  const currentMonth = monthIndex(data.reportingMonth);
  const records = data[tab].filter(record => {
    const state = isRecharge ? rechargeState(record) : record.status === "已绑定本渠道" ? "已绑定" : "已注册";
    const monthsAgo = currentMonth - monthIndex(record.date);
    return (range.id === "all" || (monthsAgo >= range.first && monthsAgo <= range.last)) && (filter === "全部" || filter === state);
  });
  function switchTab(next) {
    if (tab === next) return;
    setTab(next);
    setFilter("全部");
    closeFilters();
  }

  return (
    <div className="pc-revenue">
      <div className="pc-revenue-overview">
        <RevenueCard data={data} tone={tone} />
        {onAccount && <button className="pc-settlement-note" type="button" onClick={onAccount}><Coins size={14} aria-hidden="true" />充值订单流水，按T+1结算，提现秒到账</button>}
      </div>
      <section className="pc-promotion-details" aria-label="推广记录">
        <div className="pc-record-toolbar">
          <div className="pc-record-tabs" role="group" aria-label="记录类别">
            <button type="button" aria-pressed={isRecharge} onClick={() => switchTab("recharges")}>账单明细</button>
            <button type="button" aria-pressed={!isRecharge} onClick={() => switchTab("registrations")}>用户明细</button>
          </div>
          <div className="pc-record-filters" role="group" aria-label="记录筛选">
            <RecordFilter label={isRecharge ? "订单状态" : "绑定状态"} Icon={ListFilter} value={filter} onChange={setFilter}
              options={filters.map(id => ({ id, label: id === "全部" ? "全部状态" : id }))} {...filterControls("status")} />
            <RecordFilter label="推广明细时间" Icon={CalendarDays} value={period} onChange={setPeriod}
              options={detailPeriods} {...filterControls("period")} />
          </div>
        </div>
        <div className="pc-record-list">
          {records.map(record => isRecharge
            ? <RechargeCard key={record.id} record={record} channel={data.name} />
            : <RegistrationCard key={record.id} record={record} channel={data.name} />)}
          {!records.length && (data[tab].length ? <p className="pc-empty">暂无匹配记录</p> : <PartnerEmptyRecords />)}
        </div>
      </section>
    </div>
  );
}
