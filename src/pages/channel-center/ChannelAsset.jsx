import { ArrowLeft, CalendarDays, CircleAlert, Copy, Download, Layers, Link2, Lock, QrCode, ShieldCheck } from "lucide-react";
import { downloadAsset } from "./ChannelDialogs.jsx";

function AssetHeading({ Icon, children, aside }) {
  return <div className="cc-asset-heading"><h3><Icon size={16} />{children}</h3>{aside}</div>;
}

export default function ChannelAsset({ data, asset, onBack, onCopy, onNotify, onPoster }) {
  const canShare = asset.available && Boolean(asset.shareUrl);
  const canPoster = canShare && Boolean(asset.posterUrl);

  function unavailable(action) {
    onNotify(`该资产当前为「${asset.status}」，未启用不可${action}`);
  }

  function saveQr() {
    if (!canShare) return unavailable("保存二维码");
    downloadAsset(asset.qrUrl, `${asset.id}-qr.png`);
    onNotify(`二维码 [${asset.id}] 已保存`);
  }

  return (
    <div className="cc-asset">
      <button className="cc-asset-back" type="button" onClick={onBack}><ArrowLeft size={16} />返回推广资产列表 ({data.code})</button>
      <section className="cc-asset-card">
        <div className="cc-asset-summary">
          <div>
            <div className="cc-asset-tags"><span className="cc-asset-code">{asset.code}</span><span className={`cc-badge ${asset.available ? "cc-badge-green" : "cc-badge-red"}`}>{asset.status}</span></div>
            <h2>{asset.title}</h2>
            <span className="cc-asset-category">{asset.category}</span>
            <p className="cc-asset-validity"><CalendarDays size={12} />有效期：{asset.validity}</p>
          </div>
          <div className="cc-asset-status"><span>素材状态</span><strong>{asset.assetStatus}</strong></div>
        </div>
        {asset.description && <p className="cc-asset-description">{asset.description}</p>}
        {asset.available ? (
          <p className="cc-asset-safe"><ShieldCheck size={16} />推广链接仅携带渠道所属人数愈科研账号，渠道与推广配置由后台解析。</p>
        ) : (
          <div className="cc-asset-warning"><strong><CircleAlert size={16} />该资产当前不可生成新物料</strong><p>已停用或已过期资产不可继续复制链接或下载海报。<b>历史归因保持不变</b>：已通过该资产注册的用户，其后续绑定与有效分佣不受影响。</p></div>
        )}
      </section>
      <section className="cc-asset-card">
        <AssetHeading Icon={Link2} aside={<span>owner={data.owner}</span>}>专属推广短链</AssetHeading>
        <div className="cc-asset-link">
          <span title={asset.shareUrl}>{asset.shareUrl}</span>
          <button className={canShare ? "cc-primary" : "cc-muted-action"} type="button" onClick={() => canShare ? onCopy(asset.shareUrl, `推广短链 (${asset.id}) 已复制`) : unavailable("复制推广短链")}>
            {canShare ? <Copy size={16} /> : <Lock size={16} />}{canShare ? "复制短链" : "未启用"}
          </button>
        </div>
      </section>
      <section className="cc-asset-card">
        <AssetHeading Icon={QrCode} aside={<span className="cc-record-code">{asset.id}</span>}>专属推广二维码</AssetHeading>
        <div className="cc-asset-qr">
          <div className={`cc-asset-qr-frame${canShare ? "" : " cc-asset-qr-muted"}`}><img src={asset.qrUrl} width="144" height="144" alt="渠道推广二维码" /></div>
          <div><strong>{asset.title} 专属二维码</strong><p>扫码即自动绑定渠道 {data.code} · 资产 {asset.id}</p></div>
          <button className={canShare ? "cc-qr-action" : "cc-muted-action"} type="button" onClick={saveQr}><Download size={16} />{canShare ? "保存推广二维码" : "资产未启用"}</button>
        </div>
      </section>
      <section className="cc-asset-card">
        <AssetHeading Icon={Layers}>专属科研推广海报</AssetHeading>
        <p className="cc-asset-description cc-asset-poster-hint">
          {asset.posterUrl ? <>运营已为该推广绑定海报模板<strong>「{asset.posterTemplateName}」</strong>。点击下方按钮可预览（二维码与链接会自动替换为你的专属推广参数），确认后保存为图片分享。</> : "该推广未绑定可用的海报模板（poster_template_id：未配置），请联系运维人员维护活动推广模板。"}
        </p>
        <button className={canPoster ? "cc-primary" : "cc-muted-action"} type="button" onClick={() => canPoster ? onPoster() : asset.available ? onNotify("请运维人员维护活动推广模板") : unavailable("生成海报")}>
          <Layers size={16} />{asset.posterUrl ? "预览并保存海报" : "模板未维护，无法生成"}
        </button>
      </section>
    </div>
  );
}
