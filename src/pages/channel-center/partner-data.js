import { getChannelDemo } from "./data.js";

const reportingMonth = "2026-12";
const source = getChannelDemo("example");
const orderTypes = ["积分充值", "基础版会员", "Plus会员", "Pro会员"];
const monthlyMetrics = { commission: 1386, recharge: 3680, registrations: 38, bindings: 52 };
const todayChannels = [
  { recharge: 110, commission: 58, contribution: 339.68, registrations: 86, bindings: 12, orders: 12 },
  { recharge: 96.60, commission: 38.64, contribution: 27, registrations: 65, bindings: 8, orders: 9 },
  { recharge: 38, commission: 19, contribution: 10, registrations: 35, bindings: 4, orders: 5 },
  { recharge: 25, commission: 12.50, contribution: 6, registrations: 28, bindings: 4, orders: 3 },
  { recharge: 17.40, commission: 8.70, contribution: 3.32, registrations: 21, bindings: 4, orders: 3 },
];
const monthContributions = [110, 231.60, 21, 15, 8.40, 0, 0, 0, 0, 0];
const monthRegistrations = [10, 8, 5, 5, 4, 3, 2, 1, 0, 0];
const monthBindings = [16, 12, 8, 6, 4, 3, 2, 1, 0, 0];
const zeroChannelMetrics = { recharge: 0, commission: 0, contribution: 0, registrations: 0, bindings: 0, orders: 0 };

const childChannels = monthContributions.map((contribution, index) => {
  const number = index + 11;
  const id = `CH-${number}`;
  const name = `科研渠道 ${number}`;
  const today = todayChannels[index] || zeroChannelMetrics;
  const month = {
    recharge: index < 8 ? today.recharge + (8 - index) * 36 : 0,
    commission: index < 8 ? today.commission + (8 - index) * 18 : 0,
    contribution,
    registrations: monthRegistrations[index],
    bindings: monthBindings[index],
  };
  const date = `${reportingMonth}-${today.orders ? "04" : "02"} 10:35:00`;
  const orders = month.recharge > 0 ? [today.recharge || 36, 29.90].map((amount, entry) => {
    const rate = 35;
    return {
      id: `${id}-O${entry + 1}`, member: entry ? "周*" : "陈*", channel: name, date: entry ? "2026-11-28 09:20:00" : date,
      orderType: orderTypes[(index + entry) % orderTypes.length], amount, rate, commission: Math.round(amount * rate) / 100,
      orderStatus: "交易成功", commissionStatus: entry ? "已结算" : "待结算",
    };
  }) : [];
  return {
    id, name, today, month, reportingMonth,
    joinedAt: `2026-11-${number} 09:30:00`,
    commissionRate: 35,
    todayOrders: today.orders,
    recharges: orders,
    registrations: month.registrations > 0 ? [
      { id: `${id}-R1`, member: "陈*", channel: name, date, status: "已绑定本渠道" },
      { id: `${id}-R2`, member: "刘*", channel: name, date, status: "未绑定" },
    ] : [],
  };
});

function summarizeChildren(period, keys) {
  return Object.fromEntries(keys.map(key => [key, Number(childChannels.reduce((sum, channel) => sum + channel[period][key], 0).toFixed(2))]));
}

const childSummary = {
  today: summarizeChildren("today", ["recharge", "contribution", "registrations", "bindings", "orders"]),
  month: summarizeChildren("month", ["contribution", "registrations", "bindings"]),
  salesRate: 85,
};
const previousActivity = [
  { member: "吴*", date: "2026-11-28 11:00:00" },
  { member: "何*", date: "2026-10-15 14:25:00" },
  { member: "赵*", date: "2026-08-22 09:15:00" },
  { member: "徐*", date: "2026-03-08 16:40:00" },
  { member: "林*", date: "2025-11-09 15:30:00" },
];

export function getPartnerDemo(mode) {
  const base = getChannelDemo(mode);
  if (mode === "empty") {
    return { ...base, reportingMonth, isAgent: false, downline: { ...base.downline, children: [] } };
  }
  return {
    ...base,
    reportingMonth,
    isAgent: true,
    today: { commission: 386, recharge: 287, registrations: 235, bindings: 32 },
    month: monthlyMetrics,
    total: { commission: 4729, recharge: 7150, registrations: 1042, bindings: 286 },
    todayOrders: 32,
    commissionRate: 30,
    available: 3843,
    withdrawalLimit: 3843,
    pending: 286,
    withdrawing: 100,
    withdrawn: 500,
    ownCommission: 4489,
    totalCommission: 4729,
    downlineCommission: 240,
    bills: [{ month: "2026年12月", orderCount: 36, totalRecharge: monthlyMetrics.recharge, commission: monthlyMetrics.commission }],
    downline: { summary: childSummary, children: childChannels },
    registrations: [
      ...source.registrations.map((record, index) => ({ ...record, member: ["陈*", "李*", "周*", "张*"][index] })),
      ...previousActivity.map((record, index) => ({ ...record, id: `MOCK-R${index + 5}`, status: "已绑定本渠道" })),
    ],
    recharges: [
      { ...source.recharges[1], id: "MOCK-O04", member: "138****8024", date: "2026-12-04 11:12:00", amount: 294, commissionStatus: "已结算", channel: "科研渠道 01" },
      ...source.recharges.map((record, index) => ({ ...record, member: ["陈*", "李*", "周*"][index] })),
      { ...source.recharges[0], id: "MOCK-O05", member: "王*", date: "2026-12-03 15:40:00", amount: 198, commission: 49.5, orderStatus: "部分退款", channel: "科研渠道 04" },
      { ...source.recharges[0], id: "MOCK-O06", member: "孙*", date: "2026-12-03 14:05:00", amount: 99, commission: 0, orderStatus: "已退款", channel: "科研渠道 07" },
      ...previousActivity.map((record, index) => ({ ...source.recharges[0], ...record, id: `MOCK-O${String(index + 7).padStart(2, "0")}`, commissionStatus: "已结算" })),
    ].map((record, index) => ({ ...record, orderType: orderTypes[index % orderTypes.length] })),
  };
}
