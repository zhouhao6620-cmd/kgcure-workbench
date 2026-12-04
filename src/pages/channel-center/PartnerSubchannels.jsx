import { useState } from "react";
import { ArrowDownWideNarrow, CalendarDays, ChartNoAxesColumnIncreasing, ChevronRight, Coins, Link2, ListFilter, Percent, UserPlus, UserRound, Wallet } from "lucide-react";
import { formatMinute } from "./data.js";
import { PartnerServicePage } from "./PartnerAccount.jsx";
import PartnerRevenue, { Metric, Money, RecordFilter, useRecordFilterMenus } from "./PartnerRevenue.jsx";
import "./partner-subchannels.css";

const activityOptions = [
  { id: "all", label: "全部渠道" },
  { id: "active", label: "今日有动销" },
  { id: "inactive", label: "今日无动销" },
];
const sortOptions = [
  { id: "month", label: "按本月贡献" },
  { id: "today", label: "按今日贡献" },
  { id: "newest", label: "按注册时间" },
];
const comparators = {
  month: (a, b) => b.month.contribution - a.month.contribution,
  today: (a, b) => b.today.contribution - a.today.contribution,
  newest: (a, b) => b.joinedAt.localeCompare(a.joinedAt),
};

function topShare(channels, period, total) {
  if (!total) return "暂无贡献";
  const leader = channels.reduce((top, channel) => channel[period].contribution > top[period].contribution ? channel : top);
  return `${leader.id}贡献${Math.round(leader[period].contribution / total * 100)}%`;
}

function ContributionSummary({ summary, channels }) {
  const { today, month, salesRate } = summary;
  const activeCount = channels.filter(channel => channel.today.orders > 0).length;
  return (
    <section className="pc-revenue-card pc-contribution-summary" data-tone="purple" aria-label="渠道贡献总览">
      <dl className="pc-revenue-primary">
        <Metric label="今日渠道贡献" Icon={Coins} value={<Money value={today.contribution} />} note={topShare(channels, "today", today.contribution)} />
        <Metric label="今日渠道动销比" Icon={Percent} value={`${salesRate}%`} note={`${activeCount}个渠道有动销`} />
        <Metric label="本月渠道贡献" Icon={CalendarDays} value={<Money value={month.contribution} />} note={topShare(channels, "month", month.contribution)} />
      </dl>
      <dl className="pc-revenue-secondary">
        <Metric label="今日新增充值" Icon={Wallet} value={<Money value={today.recharge} />} note={`订单笔数 ${today.orders}`} />
        <Metric label="今日新增注册" Icon={UserPlus} value={today.registrations} note={<>本月累计 <strong>{month.registrations}</strong></>} />
        <Metric label="今日新增绑定" Icon={Link2} value={today.bindings} note={<>本月累计 <strong>{month.bindings}</strong></>} />
      </dl>
    </section>
  );
}

function ChannelAvatar() {
  return <span className="pc-member-icon pc-channel-avatar"><UserRound size={18} strokeWidth={1.65} aria-hidden="true" /></span>;
}

function ChannelCard({ channel, onOpen }) {
  const { id, name, today, month, joinedAt } = channel;
  return (
    <article className="pc-record pc-channel-card">
      <header className="pc-channel-card-head">
        <ChannelAvatar />
        <h3>{name}</h3>
        <span className="pc-channel-id">{id}</span>
      </header>
      <div className="pc-channel-card-summary">
        <dl className="pc-record-values">
          <Metric label="今日流水" value={<Money value={today.recharge} />} />
          <Metric label="TA的佣金" value={<Money value={today.commission} />} />
          <Metric label="给我贡献" value={<Money value={today.contribution} />} />
        </dl>
        <dl className="pc-record-values">
          <Metric label="本月流水" value={<Money value={month.recharge} />} />
          <Metric label="本月佣金" value={<Money value={month.commission} />} />
          <Metric label="本月贡献" value={<Money value={month.contribution} />} />
        </dl>
      </div>
      <footer className="pc-channel-card-foot">
        <span><CalendarDays size={13} strokeWidth={1.65} aria-hidden="true" />注册时间 <time dateTime={joinedAt.replace(" ", "T")}>{formatMinute(joinedAt)}</time></span>
        <ChevronRight size={18} aria-hidden="true" />
      </footer>
      <button className="pc-channel-card-open" type="button" aria-label={`查看${name}的渠道详情`} onClick={() => onOpen(id)} />
    </article>
  );
}

export function PartnerSubchannelDetail({ channel, onBack }) {
  return (
    <PartnerServicePage title={channel.name} titleIcon={<ChannelAvatar />}
      aside={<span className="pc-channel-id">{channel.id}</span>} onClose={onBack}>
      <PartnerRevenue key={channel.id} data={channel} tone="purple" />
    </PartnerServicePage>
  );
}

export default function PartnerSubchannels({ downline, onOpen }) {
  const [activity, setActivity] = useState("all");
  const [sort, setSort] = useState("month");
  const { filterControls } = useRecordFilterMenus();
  const { children, summary } = downline;
  const visibleChannels = children.filter(channel => activity === "all" || (channel.today.orders > 0) === (activity === "active"))
    .sort(comparators[sort]);

  return (
    <div className="pc-contribution-page">
      <ContributionSummary summary={summary} channels={children} />
      <section className="pc-channel-promotions" aria-labelledby="pc-channel-promotions-title">
        <h2 id="pc-channel-promotions-title">渠道推广明细</h2>
        <div className="pc-record-filters" role="group" aria-label="渠道筛选">
          <RecordFilter label="渠道动销状态" Icon={ListFilter} value={activity} onChange={setActivity} options={activityOptions} {...filterControls("activity")} />
          <RecordFilter label="渠道排序" Icon={ArrowDownWideNarrow} value={sort} onChange={setSort} options={sortOptions} {...filterControls("sort")} />
        </div>
        <div className="pc-record-list">
          {visibleChannels.map(channel => <ChannelCard key={channel.id} channel={channel} onOpen={onOpen} />)}
          {visibleChannels.length === 0 && <p className="pc-empty">暂无匹配渠道</p>}
        </div>
      </section>
    </div>
  );
}
