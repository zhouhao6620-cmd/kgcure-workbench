import { ArrowDownRight, Network, UsersRound } from "lucide-react";
import "./channel-downline.css";

const statusTones = {
  启用中: "success",
  交易成功: "success",
  可结算: "success",
  已结算: "success",
  已到账: "success",
  已绑定本渠道: "success",
  正常运营: "success",
  打款成功: "success",
  待处理: "warning",
  处理中: "warning",
  待结算: "warning",
  部分退款: "warning",
  审核中: "warning",
  提现中: "warning",
  已退款: "danger",
  已冲销: "danger",
  提现失败: "danger",
  审核退回: "danger",
  已绑定其他渠道: "danger",
  已停用: "danger",
  已过期: "danger",
  不计佣: "danger",
  未绑定: "accent",
  生成成功: "accent",
  充值开通: "accent",
  兑换码激活: "accent",
};

const moneyFormatter = new Intl.NumberFormat("zh-CN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const countFormatter = new Intl.NumberFormat("zh-CN");

function numberOrZero(value) {
  return Number.isFinite(value) ? value : 0;
}

function money(value) {
  return `¥${moneyFormatter.format(numberOrZero(value))}`;
}

function count(value) {
  return countFormatter.format(numberOrZero(value));
}

function Figure({ label, value, accent }) {
  return (
    <div className="cc-downline-figure" data-accent={accent || undefined}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function DownlineCard({ channel }) {
  const direct = channel.relation === "direct";
  const RelationIcon = direct ? UsersRound : Network;

  return (
    <article className="cc-downline-card">
      <div className="cc-downline-card-heading">
        <div className="cc-downline-identity">
          <span className="cc-downline-icon"><RelationIcon size={16} aria-hidden="true" /></span>
          <div className="cc-downline-identity-text">
            <div className="cc-downline-name-line">
              <h3>{channel.name}</h3>
              <span className="cc-downline-relation">{direct ? "直属下级" : "间接下级"}</span>
            </div>
            <p>{channel.id}</p>
          </div>
        </div>
        <span className="cc-downline-status" data-tone={statusTones[channel.status]}>{channel.status}</span>
      </div>

      <div className="cc-downline-details">
        <Figure label="有效充值" value={money(channel.effectiveRecharge)} />
        <Figure label="订单数" value={`${count(channel.orderCount)} 笔`} />
        <Figure label="注册" value={count(channel.registered)} />
        <Figure label="绑定" value={count(channel.bound)} />
      </div>

      <div className="cc-downline-commissions">
        <div className="cc-downline-rate">
          <span>渠道分佣比例</span>
          <strong>{numberOrZero(channel.commissionRate)}%</strong>
        </div>
        <div className="cc-downline-commission-values">
          <Figure label="下级渠道分佣" value={money(channel.childCommission)} />
          <ArrowDownRight size={16} aria-hidden="true" />
          <Figure label="我的下级分佣" value={money(channel.myCommission)} accent />
        </div>
      </div>
    </article>
  );
}

export default function ChannelDownline({ downline }) {
  const { children = [], summary = {} } = downline ?? {};
  if (!children.length) return null;

  return (
    <section className="cc-downline">
      <div className="cc-downline-heading">
        <h2>下级渠道贡献</h2>
        <span>共 {children.length} 个可查看的下级渠道</span>
      </div>

      <div className="cc-downline-summary">
        <Figure label="有效充值" value={money(summary.effectiveRecharge)} />
        <Figure label="订单数" value={`${count(summary.orderCount)} 笔`} />
        <Figure label="下级渠道分佣" value={money(summary.childCommission)} />
        <Figure label="我的下级分佣" value={money(summary.myCommission)} accent />
      </div>

      <div className="cc-downline-list">
        {children.map((channel) => <DownlineCard key={channel.id} channel={channel} />)}
      </div>
    </section>
  );
}
