import { sitePath } from "../../site-path.js";

export const DEMO_PHONE = "13800138000";
export const DEMO_CODE = "123456";

const zeroMetrics = { registrations: 0, bindings: 0, recharge: 0, commission: 0 };
const childChannels = [
  { id: "CH-DEMO-A", name: "演示渠道 A", relation: "direct", status: "正常运营", commissionRate: 35 },
  { id: "CH-DEMO-B", name: "演示渠道 B", relation: "direct", status: "正常运营", commissionRate: 35 },
  { id: "CH-DEMO-C", name: "演示渠道 C", relation: "direct", status: "正常运营", commissionRate: 35 },
  { id: "CH-DEMO-D", name: "演示渠道 D", relation: "direct", status: "正常运营", commissionRate: 35 },
];
const emptyChildMetrics = { effectiveRecharge: 0, orderCount: 0, registered: 0, bound: 0, childCommission: 0, myCommission: 0 };
const emptyDownline = { summary: emptyChildMetrics, children: childChannels.map(channel => ({ ...channel, ...emptyChildMetrics })) };

const empty = {
  name: "演示合作渠道",
  code: "CH-DEMO",
  owner: "DEMO-OWNER",
  contact: "示例联系人",
  phone: "138****8000",
  loginPhone: DEMO_PHONE,
  joinedAt: "2026-12-04 09:00:00",
  shareUrl: "https://example.test/r/channel-demo",
  settlementMethod: "支付宝",
  commissionRate: 30,
  available: 0,
  pending: 0,
  withdrawing: 0,
  withdrawn: 0,
  ownCommission: 0,
  totalCommission: 0,
  today: zeroMetrics,
  month: zeroMetrics,
  total: zeroMetrics,
  downline: emptyDownline,
  registrations: [],
  bindings: [],
  recharges: [],
  assets: [],
  bills: [],
  withdrawals: [],
};

const asset = ({ code, title, description, template, status = "启用中", validity = "长期有效" }) => ({
  id: code,
  code,
  title,
  description,
  status,
  validity,
  available: status === "启用中",
  assetStatus: status === "启用中" ? "生成成功" : status,
  category: "一级推广",
  template,
  posterTemplateName: template === "light" ? "数愈AI平台-浅色" : template === "dark" ? "数愈AI平台-深色" : "",
  shareUrl: `https://example.test/r/${code.toLowerCase()}`,
  qrUrl: sitePath(`/channel-center/${code.toLowerCase()}-qr.png`),
  posterUrl: template ? sitePath(`/channel-center/poster-${template}.html`) : null,
  posterImageUrl: template ? sitePath(`/channel-center/poster-${template}.png`) : null,
});

const liveMockMetrics = { registrations: 4, bindings: 3, recharge: 347.9, commission: 173.95 };
const observedMock = {
  ...empty,
  commissionRate: 50,
  available: 79.45,
  withdrawalLimit: 64.45,
  pending: 49.5,
  withdrawing: 15,
  withdrawn: 15,
  ownCommission: 173.95,
  totalCommission: 173.95,
  today: liveMockMetrics,
  month: liveMockMetrics,
  total: liveMockMetrics,
  registrations: [
    { id: "MOCK-R04", member: "演示用户 D", date: "2026-12-04 10:40:00", status: "已绑定本渠道", source: "CH-DEMO 渠道注册（Mock）" },
    { id: "MOCK-R03", member: "演示用户 C", date: "2026-12-04 10:05:00", status: "已绑定本渠道", source: "CH-DEMO 渠道注册（Mock）" },
    { id: "MOCK-R02", member: "演示用户 B", date: "2026-12-04 09:20:00", status: "已绑定本渠道", source: "CH-DEMO 渠道注册（Mock）" },
    { id: "MOCK-R01", member: "演示用户 A", date: "2026-12-04 09:10:00", status: "未绑定", source: "CH-DEMO 渠道注册（Mock）" },
  ],
  bindings: [
    { id: "MOCK-B03", member: "演示用户 D", date: "2026-12-04 11:05:00", source: "充值开通", memberLevel: "未开通会员" },
    { id: "MOCK-B02", member: "演示用户 C", date: "2026-12-04 10:20:00", source: "充值开通", memberLevel: "未开通会员" },
    { id: "MOCK-B01", member: "演示用户 B", date: "2026-12-04 09:35:00", source: "充值开通", memberLevel: "未开通会员" },
  ],
  recharges: [
    { id: "MOCK-O03", member: "演示用户 D", item: "CH-DEMO 测试积分充值", rate: 50, date: "2026-12-04 11:05:00", amount: 49.9, netAmount: 49.9, commission: 24.95, orderStatus: "交易成功", commissionStatus: "可结算" },
    { id: "MOCK-O02", member: "演示用户 C", item: "CH-DEMO 测试专业版月卡", rate: 50, date: "2026-12-04 10:20:00", amount: 199, netAmount: 199, commission: 99.5, orderStatus: "交易成功", commissionStatus: "可结算" },
    { id: "MOCK-O01", member: "演示用户 B", item: "CH-DEMO 测试基础会员", rate: 50, date: "2026-12-04 09:35:00", amount: 99, netAmount: 99, commission: 49.5, orderStatus: "交易成功", commissionStatus: "待结算" },
  ],
  bills: [{ month: "2026年12月", orderCount: 3, totalRecharge: 347.9, commission: 173.95 }],
  withdrawals: [
    { id: "MOCK-W04", amount: 10, status: "提现失败", date: "2026-12-04 12:00:00", account: "d***@example.test", payee: "示例联系人", reason: "MOCK 测试：账户信息校验失败" },
    { id: "MOCK-W03", amount: 15, status: "已到账", date: "2026-12-04 11:36:00", account: "d***@example.test", payee: "示例联系人", voucher: "MOCK-PAY-01" },
    { id: "MOCK-W02", amount: 30, status: "处理中", date: "2026-12-04 11:25:00", account: "d***@example.test", payee: "示例联系人" },
    { id: "MOCK-W01", amount: 5, status: "待处理", date: "2026-12-04 11:20:00", account: "d***@example.test", payee: "示例联系人" },
  ],
};

const materialAndRefundSample = {
  ...empty,
  available: 360,
  pending: 120,
  withdrawing: 60,
  withdrawn: 180,
  ownCommission: 600,
  downlineCommission: 120,
  totalCommission: 720,
  today: { registrations: 3, bindings: 2, recharge: 400, commission: 120 },
  month: { registrations: 12, bindings: 7, recharge: 1800, commission: 540 },
  total: { registrations: 18, bindings: 10, recharge: 2400, commission: 720 },
  downline: {
    summary: { effectiveRecharge: 1200, orderCount: 3, childCommission: 200, myCommission: 120 },
    children: [
      { ...childChannels[0], effectiveRecharge: 1000, orderCount: 2, registered: 6, bound: 3, childCommission: 180, myCommission: 100 },
      { ...childChannels[1], ...emptyChildMetrics, registered: 2 },
      { ...childChannels[2], relation: "indirect", commissionRate: 10, effectiveRecharge: 200, orderCount: 1, registered: 3, bound: 1, childCommission: 20, myCommission: 20 },
      { ...childChannels[3], ...emptyChildMetrics, relation: "indirect", status: "已停用", commissionRate: 10 },
    ],
  },
  registrations: [
    { id: "R-001", member: "科研用户 A", phone: "139****0601", date: "2026-12-04 10:32:00", status: "已绑定本渠道", source: "PRM-DEMO-LIGHT" },
    { id: "R-002", member: "科研用户 B", phone: "139****0602", date: "2026-12-04 09:40:00", status: "未绑定", source: "PRM-DEMO-LIGHT" },
    { id: "R-003", member: "科研用户 C", phone: "139****0603", date: "2026-12-04 09:12:00", status: "已绑定其他渠道", source: "PRM-DEMO-DARK" },
  ],
  bindings: [
    { id: "B-001", member: "科研用户 A", date: "2026-12-04 10:35:00", source: "充值开通", memberLevel: "Plus" },
    { id: "B-002", member: "科研用户 D", date: "2026-12-04 08:14:00", source: "兑换码激活", memberLevel: "基础" },
  ],
  recharges: [
    { id: "DEMO-ORDER-01", member: "科研用户 A", item: "Plus 会员充值", rate: 30, date: "2026-12-04 10:36:00", amount: 400, netAmount: 400, commission: 120, orderStatus: "交易成功", commissionStatus: "待结算" },
    { id: "DEMO-ORDER-02", member: "科研用户 E", item: "科研额度充值", rate: 30, date: "2026-12-03 14:20:00", amount: 600, netAmount: 600, commission: 180, orderStatus: "交易成功", commissionStatus: "可结算" },
    { id: "DEMO-ORDER-03", member: "科研用户 F", item: "专业会员充值", rate: 30, date: "2026-12-02 11:35:00", amount: 1000, netAmount: 800, commission: 240, orderStatus: "部分退款", commissionStatus: "已结算" },
    { id: "DEMO-ORDER-04", member: "科研用户 G", item: "基础会员充值", rate: 30, date: "2026-12-01 16:08:00", amount: 100, netAmount: 0, commission: 0, orderStatus: "已退款", commissionStatus: "已冲销" },
  ],
  assets: [
    asset({ code: "PRM-DEMO-LIGHT", title: "数愈科研 AI · 亮色海报", description: "用于介绍科研能力和工作流的推广物料。", template: "light" }),
    asset({ code: "PRM-DEMO-DARK", title: "数愈科研 AI · 深色海报", description: "用于学术社群和内容分享的推广物料。", template: "dark" }),
    asset({ code: "PRM-DEMO-CLOSED", title: "已结束的演示活动", status: "已过期", validity: "2026-11-01 ~ 2026-11-30" }),
  ],
  bills: [
    { month: "2026-12", orderCount: 4, totalRecharge: 1800, commission: 540 },
    { month: "2026-11", orderCount: 2, totalRecharge: 600, commission: 180 },
  ],
  withdrawals: [
    { id: "DEMO-W03", amount: 60, status: "审核中", date: "2026-12-03 10:20:00", account: "d***@example.test", payee: "示例联系人" },
    { id: "DEMO-W02", amount: 80, status: "提现失败", date: "2026-12-02 16:20:00", account: "d***@example.test", payee: "示例联系人", reason: "收款账户信息核对未通过" },
    { id: "DEMO-W01", amount: 180, status: "已到账", date: "2026-11-30 11:30:00", account: "d***@example.test", payee: "示例联系人", voucher: "DEMO-PAY-01" },
  ],
};

export function getChannelDemo(mode) {
  if (mode === "empty") return empty;
  if (mode === "scenarios") return materialAndRefundSample;
  return observedMock;
}

export function formatMoney(amount) {
  return `¥${amount.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatMinute(timestamp) {
  return (timestamp || "--").slice(0, 16).replace("T", " ");
}
