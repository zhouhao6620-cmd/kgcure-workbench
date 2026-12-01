import { sitePath } from '../site-path.js';

export function proxyPayPath(order) {
  const params = new URLSearchParams({
    kind: order.kind,
    amount: String(order.amount),
    inviter: order.inviter || '周浩',
  });
  if (order.kind === 'membership') {
    params.set('plan', order.plan);
    params.set('months', String(order.months));
  } else {
    params.set('points', String(order.points));
  }
  return sitePath('/proxy-pay/preview') + '?' + params.toString();
}

export function proxyPayLink(order) {
  return typeof window === 'undefined' ? proxyPayPath(order) : window.location.origin + proxyPayPath(order);
}

export function proxyOrderCopy(order) {
  if (order.kind === 'membership') {
    const months = Number(order.months) || 1;
    return {
      projectLabel: '会员开通',
      itemLabel: `${order.plan || 'Plus'} 会员 · ${months} 个月`,
      arrivalLabel: '会员权益',
    };
  }
  return {
    projectLabel: '积分充值',
    itemLabel: `${Number(order.points || 0).toLocaleString('zh-CN')} 通用积分`,
    arrivalLabel: '积分',
  };
}
