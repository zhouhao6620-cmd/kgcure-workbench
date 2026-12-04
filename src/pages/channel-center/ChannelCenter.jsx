import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChartNoAxesColumnIncreasing, CircleQuestionMark, House, Megaphone, Network, UserRound } from "lucide-react";
import ChannelHome from "./ChannelHome.jsx";
import ChannelAccount from "./ChannelAccount.jsx";
import ChannelPromotion from "./ChannelPromotion.jsx";
import ChannelLogin from "./ChannelLogin.jsx";
import ChannelAsset from "./ChannelAsset.jsx";
import { ChannelLegal, ChannelRecords, ChannelWithdrawal, PosterDialog } from "./ChannelDialogs.jsx";
import { getChannelDemo } from "./data.js";
import { sitePath } from "../../site-path.js";
import { useRouter } from "../../router.jsx";
import PartnerAccount from "./PartnerAccount.jsx";
import PartnerLogin, { PartnerLegalPage } from "./PartnerLogin.jsx";
import PartnerRevenue from "./PartnerRevenue.jsx";
import PartnerSubchannels, { PartnerSubchannelDetail } from "./PartnerSubchannels.jsx";
import { getPartnerDemo } from "./partner-data.js";
import "./channel-center.css";
import "./partner-center.css";

const demoSessionKey = "kgcure-channel-demo-session";
const tabs = [
  { id: "home", label: "首页", Icon: House },
  { id: "promote", label: "马上推广", Icon: Megaphone },
  { id: "account", label: "个人中心", Icon: UserRound },
];
const partnerTabs = [
  { id: "home", label: "实时收益", Icon: ChartNoAxesColumnIncreasing },
  { id: "subchannels", label: "渠道贡献", Icon: Network },
  { id: "account", label: "个人中心", Icon: UserRound },
];
const accountPages = ["withdraw", "withdrawals", "bills"];

function ChannelHeader({ data, onRules }) {
  return (
    <header className="cc-topbar">
      <div className="cc-identity">
        <span className="cc-avatar" aria-hidden="true">{data.name[0]}</span>
        <div className="cc-identity-text">
          <p>{data.name}</p>
          <p>Channel ID: {data.code}</p>
        </div>
      </div>
      <button type="button" className="cc-rules" title="渠道合作伙伴推广协议" onClick={onRules}>
        <CircleQuestionMark size={16} />规则
      </button>
    </header>
  );
}

function PartnerHeader({ phone, channelCount }) {
  return <header className="pc-topbar">
    <span className="kg-logo" role="img" aria-label="KGcure" style={{ backgroundImage: `url(${sitePath("/design-preview/kgcure-logo.png")})` }} />
    <span className="pc-header-phone">{channelCount == null ? <><span className="pc-member-icon"><UserRound size={15} aria-hidden="true" /></span>{phone}</> : `${channelCount}个子渠道`}</span>
  </header>;
}

function ChannelNav({ active, onChange, items }) {
  return (
    <nav className="cc-bottom-nav" aria-label="渠道中心导航" data-items={items.length}>
      {items.map(({ id, label, Icon }) => (
        <button key={id} type="button" aria-current={active === id ? "page" : undefined} onClick={() => onChange(id)}>
          <Icon size={24} aria-hidden="true" />{label}
        </button>
      ))}
    </nav>
  );
}

export default function ChannelCenter({ demo, original }) {
  const { path, query, navigate } = useRouter();
  const useOriginal = original || demo === "scenarios";
  const [data, setData] = useState(() => useOriginal ? getChannelDemo(demo) : getPartnerDemo(demo));
  const [signedIn, setSignedIn] = useState(() => {
    if (["empty", "example", "scenarios"].includes(demo)) return true;
    return demo !== "login" && sessionStorage.getItem(demoSessionKey) === "yes";
  });
  const [originalTab, setOriginalTab] = useState("home");
  const [asset, setAsset] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [toast, setToast] = useState(null);
  const pageOrigin = useRef(null);
  const previousPage = useRef(null);
  const hasChildren = data.isAgent && Boolean(data.downline?.children.length);
  const items = useOriginal ? tabs : partnerTabs.filter(({ id }) => id !== "subchannels" || hasChildren);
  const view = query.get("view");
  const channelId = query.get("channel");
  const isPartnerLegal = view === "agreement" || view === "privacy";
  const channelDetail = hasChildren && view === "channel" && data.downline.children.find(channel => channel.id === channelId);
  const partnerPage = !useOriginal && (isPartnerLegal || (signedIn && (accountPages.includes(view) || channelDetail))) ? view : null;
  const tab = query.get("tab") || (channelDetail ? "subchannels" : accountPages.includes(view) ? "account" : "home");
  const active = useOriginal ? originalTab : items.some(item => item.id === tab) ? tab : "home";

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "数愈渠道合作伙伴中心";
    return () => { document.title = previousTitle; };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useLayoutEffect(() => {
    if (partnerPage) {
      window.scrollTo(0, 0);
    } else if (previousPage.current) {
      const origin = pageOrigin.current;
      window.scrollTo(0, origin?.scroll ?? 0);
      origin?.trigger?.focus({ preventScroll: true });
      pageOrigin.current = null;
    }
    previousPage.current = partnerPage;
  }, [partnerPage, channelId]);

  function notify(message) {
    setToast({ message });
  }

  function changeTab(tab) {
    if (tab === active && !asset) return;
    setAsset(null);
    if (useOriginal) setOriginalTab(tab);
    else navigatePartner({ tab: tab === "home" ? null : tab, view: null, channel: null });
    window.scrollTo(0, 0);
  }

  function navigatePartner(params, options) {
    const next = new URLSearchParams(query);
    for (const [key, value] of Object.entries(params)) {
      if (value == null) next.delete(key);
      else next.set(key, value);
    }
    navigate(next.size ? `${path}?${next}` : path, options);
  }

  function openPartnerPage(next, channel = null) {
    pageOrigin.current = { scroll: window.scrollY, trigger: document.activeElement };
    navigatePartner({ view: next, channel }, { state: { channelCenterBack: true } });
  }

  function closePartnerPage() {
    if (window.history.state?.channelCenterBack) window.history.back();
    else navigatePartner({ tab: active === "home" ? null : active, view: null, channel: null }, { replace: true });
  }

  function selectAsset(next) {
    setAsset(next);
    window.scrollTo(0, 0);
  }

  function signIn() {
    sessionStorage.setItem(demoSessionKey, "yes");
    if (!useOriginal && demo !== "example") {
      navigatePartner({ demo: "example", tab: null, view: null, channel: null });
      window.scrollTo(0, 0);
      return;
    }
    setSignedIn(true);
    window.scrollTo(0, 0);
    notify(`登录成功，欢迎 ${data.name}`);
  }

  function signOut() {
    sessionStorage.removeItem(demoSessionKey);
    setSignedIn(false);
    setDialog(null);
    setAsset(null);
    if (useOriginal) setOriginalTab("home");
    else navigatePartner({ tab: null, view: null, channel: null }, { replace: true });
    window.scrollTo(0, 0);
    notify("已退出渠道登录");
  }

  async function copy(value, label = "已复制") {
    try {
      await navigator.clipboard.writeText(value);
      notify(label.includes("已复制") ? label : `${label}已复制`);
    } catch {
      notify("复制失败，请长按或右键选择文本手动复制");
    }
  }

  function submitWithdrawal({ amount, payeeName, accountNo }) {
    const cents = Math.round(amount * 100);
    const record = {
      id: window.crypto.randomUUID(),
      amount,
      status: "审核中",
      date: new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeStyle: "medium", timeZone: "Asia/Shanghai" }).format(new Date()),
      account: `${accountNo.slice(0, 1)}***${accountNo.includes("@") ? accountNo.slice(accountNo.indexOf("@")) : accountNo.slice(-4)}`,
      payee: `${payeeName[0]}**`,
    };
    setData(current => {
      const available = Math.round(current.available * 100);
      const limit = Math.round((current.withdrawalLimit ?? current.available) * 100);
      if (cents > limit) return current;
      return {
        ...current,
        available: (available - cents) / 100,
        withdrawalLimit: (limit - cents) / 100,
        withdrawing: (Math.round(current.withdrawing * 100) + cents) / 100,
        withdrawals: [record, ...current.withdrawals],
      };
    });
    setDialog(null);
    if (!useOriginal) closePartnerPage();
    notify("演示提现已提交，等待运营打款");
  }

  function openLegal(type) {
    if (useOriginal) setDialog(type);
    else openPartnerPage(type);
  }
  const onRules = () => openLegal("agreement");
  const onWithdraw = () => setDialog("withdraw");
  const closeDialog = () => setDialog(null);
  const Login = useOriginal ? ChannelLogin : PartnerLogin;

  return (
    <div className={useOriginal ? "channel-center" : "channel-center partner-center"}>
      {partnerPage && isPartnerLegal && <PartnerLegalPage type={partnerPage} onBack={closePartnerPage} />}
      {partnerPage === "channel" && <PartnerSubchannelDetail channel={channelDetail} onBack={closePartnerPage} />}
      {(partnerPage === "bills" || partnerPage === "withdrawals") && <ChannelRecords page type={partnerPage} data={data} onClose={closePartnerPage} />}
      {partnerPage === "withdraw" && <ChannelWithdrawal page data={data} onClose={closePartnerPage} onSubmit={submitWithdrawal} />}
      <div className="pc-frame" hidden={Boolean(partnerPage)}>
      {signedIn ? (
        <div className="cc-shell">
          {useOriginal ? <ChannelHeader data={data} onRules={onRules} /> : active !== "account" && <PartnerHeader phone={data.loginPhone} channelCount={active === "subchannels" ? data.downline.children.length : undefined} />}
          <main className="cc-content">
            {active === "home" && (useOriginal ? <ChannelHome data={data} onRules={onRules} onWithdraw={onWithdraw} /> : <PartnerRevenue data={data} onAccount={() => changeTab("account")} />)}
            {active === "subchannels" && hasChildren && <PartnerSubchannels downline={data.downline} onOpen={id => openPartnerPage("channel", id)} />}
            {active === "promote" && (asset
              ? <ChannelAsset data={data} asset={asset} onBack={() => selectAsset(null)} onCopy={copy} onNotify={notify} onPoster={() => setDialog("poster")} />
              : <ChannelPromotion data={data} onAsset={selectAsset} />)}
            {active === "account" && (useOriginal ? (
              <ChannelAccount data={data} onRules={onRules} onWithdraw={onWithdraw}
                onBills={() => setDialog("bills")} onWithdrawalRecords={() => setDialog("withdrawals")}
                onLogout={signOut} onCopy={copy} />
            ) : <PartnerAccount data={data} onOpen={openPartnerPage} onLogout={signOut} />)}
          </main>
          <ChannelNav active={active} onChange={changeTab} items={items} />
        </div>
      ) : <Login onLogin={signIn} onLegal={openLegal} onNotify={notify} />}
      </div>
      {useOriginal && (dialog === "agreement" || dialog === "privacy") && <ChannelLegal initialTab={dialog} onClose={closeDialog} />}
      {(dialog === "bills" || dialog === "withdrawals") && <ChannelRecords type={dialog} data={data} onClose={closeDialog} />}
      {dialog === "withdraw" && <ChannelWithdrawal data={data} onClose={closeDialog} onSubmit={submitWithdrawal} />}
      {dialog === "poster" && asset && <PosterDialog asset={asset} onClose={closeDialog} onNotify={notify} />}
      {toast && <div className="cc-toast" role="status">{toast.message}</div>}
    </div>
  );
}
