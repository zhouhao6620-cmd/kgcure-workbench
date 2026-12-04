import { ArrowRight, ChevronRight, Clock, Share2 } from 'lucide-react';
import './channel-partner.css';

function validityText({ validFrom, validUntil }) {
  if (!validFrom && !validUntil) return '长期有效';
  return `${validFrom?.slice(0, 10) || '—'} ~ ${validUntil?.slice(0, 10) || '长期'}`;
}

function PromotionAsset({ asset, onSelect }) {
  const { id, code, title, description, available = true, shareUrl, posterUrl } = asset;
  const status = asset.status || (available ? '启用中' : '已停用');
  const materialStatus = asset.assetStatus || (shareUrl || posterUrl ? '生成成功' : '未配置');

  return (
    <button
      className="cc-promotion-asset"
      type="button"
      data-available={available}
      onClick={() => onSelect?.(asset)}
    >
      <span className="cc-promotion-asset-head">
        <span className="cc-promotion-badges">
          <span className="cc-promotion-code">{code || id}</span>
          <span className="cc-promotion-status">{status}</span>
          {asset.posterTemplateName && <span className="cc-promotion-category">{asset.posterTemplateName}</span>}
        </span>
        <ChevronRight size={16} className="cc-promotion-chevron" aria-hidden="true" />
      </span>
      <span className="cc-promotion-asset-title">{title}</span>
      <span className="cc-promotion-validity">
        <Clock size={16} aria-hidden="true" />
        <span>有效期：{asset.validity || validityText(asset)}</span>
      </span>
      {description && <span className="cc-promotion-description">{description}</span>}
      <span className="cc-promotion-asset-foot">
        <span className="cc-promotion-material-status">素材状态: <strong>{materialStatus}</strong></span>
        <span className="cc-promotion-asset-action">查看物料 <ArrowRight size={12} aria-hidden="true" /></span>
      </span>
    </button>
  );
}

export default function ChannelPromotion({ data = {}, onAsset }) {
  const assets = Array.isArray(data.assets) ? data.assets : [];
  const channelLabel = [data.code, data.name].filter(Boolean).join(' · ') || '--';

  return (
    <div className="cc-promotion-page">
      <section className="cc-promotion-intro">
        <div className="cc-promotion-intro-head">
          <div className="cc-promotion-identity">
            <span className="cc-promotion-icon"><Share2 size={20} aria-hidden="true" /></span>
            <div>
              <h2 className="cc-promotion-title">推广资产库 (PRM)</h2>
              <p className="cc-promotion-channel">归属渠道：<strong>{channelLabel}</strong></p>
            </div>
          </div>
          <span className="cc-promotion-count">共 {assets.length} 个资产</span>
        </div>
        <p className="cc-promotion-intro-hint">
          点击进入资产可获取专属推广短链、二维码与科研海报；物料均已内嵌渠道 ID：<strong>{data.code || '--'}</strong>。
        </p>
      </section>

      <section className="cc-promotion-list">
        <div className="cc-promotion-list-head">
          <h2 className="cc-promotion-list-title">该渠道可用推广资产列表</h2>
          <span className="cc-promotion-list-hint">点击查看物料</span>
        </div>
        {assets.length > 0 ? assets.map((asset) => (
          <PromotionAsset key={asset.id} asset={asset} onSelect={onAsset} />
        )) : (
          <p className="cc-promotion-empty">当前渠道暂无已下发的推广资产</p>
        )}
      </section>
    </div>
  );
}
