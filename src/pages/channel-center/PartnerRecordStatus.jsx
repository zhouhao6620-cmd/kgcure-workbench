import { CircleCheck, CircleMinus, CircleX, Clock3, Undo2 } from "lucide-react";

const icons = {
  "待结算": Clock3,
  "已结算": CircleCheck,
  "已退款": Undo2,
  "部分退款": CircleMinus,
  "已绑定": CircleCheck,
  "待绑定": Clock3,
  "已到账": CircleCheck,
  "审核中": Clock3,
  "处理中": Clock3,
  "待处理": Clock3,
  "提现失败": CircleX,
};

export default function PartnerRecordStatus({ state }) {
  const Icon = icons[state];
  return <span className="pc-record-status" data-state={state}>{Icon && <Icon size={13} strokeWidth={1.7} aria-hidden="true" />}{state}</span>;
}
