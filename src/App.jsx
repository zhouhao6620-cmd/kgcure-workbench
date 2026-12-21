import { COMMUNITY_SKILL_EXAMPLES } from './content/community-skill-examples.js';
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "./router.jsx";
import { sitePath } from './site-path.js';
import {
  ArrowRight,
  ArrowUp,
  Award,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  CreditCard,
  FlaskConical,
  Folder,
  Languages,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  MessageSquarePlus,
  MessagesSquare,
  Microscope,
  MoreHorizontal,
  Palette,
  PanelLeftClose,
  Paperclip,
  Search,
  Sparkles,
  Upload,
  User,
  X,
} from "lucide-react";
import { categories, researchWorkflows, shortcuts } from "./data.js";
import { Approvals, Checkout, MembershipPlans, MyFiles, ProfilePage, Recharge, libraryAttachmentFiles } from "./pages/account.jsx";
import { MyFavorites } from './pages/MyFavorites.jsx';
import { PersonalVerification } from "./pages/PersonalVerification.jsx";
import { ProxyPay } from './pages/ProxyPay.jsx';
import { BillingUsage } from "./pages/BillingUsage.jsx";
import { SAMPLE_QUOTA_REMAINING } from "./pages/billing-usage-data.js";
import { DrawingChat, MultiStepChat, WorkflowAssistantChat } from "./pages/chats.jsx";
import { CapabilityDemo } from './pages/CapabilityDemo.jsx';
import { ConversationDemos } from './pages/ConversationDemos.jsx';
import { Login } from "./pages/Login.jsx";
import { LandingPage } from "./pages/landing.jsx";
import { DrawingPage, ServicePage } from "./pages/services.jsx";
import { ResearchSpaceDetail, ResearchSpaceList } from "./pages/spaces.jsx";
import { WorkflowCase, WorkflowDetail, WorkflowList } from "./pages/workflows.jsx";
import { HistorySearch } from "./design-system/HistorySearch.jsx";
import { ConversationFilePreview } from './design-system/ConversationFiles.jsx';
import { BusinessFrame } from "./design-system/BusinessFrame.jsx";
import { CapabilityStore } from "./design-system/CapabilityStore.jsx";
import { CapabilitySearch } from './design-system/CapabilitySearch.jsx';
import { CAPABILITY_SEARCH_PATH, capabilitySearchPath } from './content/capability-search.js';
import { BusinessHome } from "./design-system/BusinessHome.jsx";
import { DesignPreview } from "./design-preview/DesignPreview.jsx";
import { ReviewDocument } from './design-system/ReviewDocument.jsx';
import { EVALUATION_PATH } from './content/review-capabilities.js';
import { capabilityDemoPath, capabilityDemoPrefix, capabilityDemos, defaultCaseDemoId, researchConversationDemos } from './content/capability-demos.js';
import { conversationDemoHistory, conversationDemosPath, conversationSceneId, conversationScenes, publicConversationScene } from './content/conversation-demo-scenes.js';
import { downloadConversation } from './content/conversation-transcript.js';
import { ResearchConversation, ResearchConversationDemo, makeSession } from './design-system/ResearchConversation.jsx';
import { ResearchSpaces, ResearchSpaceSettings, applyResearchSpaceSettings, initialResearchSpaces, rememberOriginalSpaceDeletion, researchSpaceFiles, spaceMembers } from './design-system/ResearchSpaces.jsx';
import { addSpaceLog, DEFAULT_PROJECT_FOLDER, researchRecordFolderId, spaceMemberPreview, spaceOwnerId, spaceOwnerPreview, useSpaceDownloadRequests } from './design-system/space-access.js';
import { ComposerSources } from './design-system/composer-sources.js';
import { ContributionPage } from './design-system/ContributionPage.jsx';
import { CapabilityCase } from './design-system/CapabilityCase.jsx';
import { SecondaryPageShell } from './design-system/SecondaryPageShell.jsx';
import { capabilityById, capabilityPath, hasPreviewDetail } from './content/catalog.js';
import { isCapabilityFavoriteStorageEvent, readCapabilityFavorites, writeCapabilityFavorite } from './content/capability-favorites.js';
import { canUseCapability, EXCLUSIVE_AGENT_REQUIREMENT, previewMembershipTier } from './content/membership.js';
import { Button, Modal } from './design-preview/components.jsx';

const cx = (...items) => items.filter(Boolean).join(" ");

const models = [
  { name: "SHUYU Flash", description: "响应速度更快，兼顾质量与使用成本，适合问答、改写、总结等常规任务" },
  { name: "SHUYU Pro", description: "具备更强的分析与推理能力，适合专业研究、复杂问题和多步骤任务" },
  { name: "SHUYU Image", description: "生成和修改科研图片，支持图片参考与多种格式导出" },
];

const CONVERSATIONS = [
  { id: "d6afecac-2d0c-49e5-952f-ea432738f373", title: "工作流全流程展示" },
  { id: "e9dd87e0-b232-479d-b0a9-5ba249a76a78", title: "科研绘图流程" },
  { id: "d6c2cf5e-73a8-4ec2-999e-07ff5c2f2943", title: "自由对话-多步骤完整演示" },
  { id: "d00e51b8-6552-4d64-9042-9c537a7f8c61", title: "工作流推荐助手" },
];

function HeartIcon({ filled }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}

function AccountMenu({ onNavigate, onClose }) {
  return (
    <div className="menu account-menu" role="menu" aria-label="账户菜单">
      <button type="button" role="menuitem" className="menu-item" onClick={() => onNavigate("/workspace/my-files")}>
        <Folder size={16} /><span>我的文件</span>
      </button>
      <button type="button" role="menuitem" className="menu-item" onClick={() => onNavigate("/workspace/approvals")}>
        <ClipboardCheck size={16} /><span>我的审批</span>
      </button>
      <div className="menu-divider" />
      <button type="button" role="menuitem" className="menu-item" onClick={() => onNavigate("/workspace/membership")}>
        <CreditCard size={16} /><span>账单与用量</span>
      </button>
      <button type="button" role="menuitem" className="menu-item" onClick={() => onNavigate("/workspace/membership-plans")}>
        <Sparkles size={16} /><span>会员套餐</span>
      </button>
      <button type="button" role="menuitem" className="menu-item" onClick={() => onNavigate("/workspace/profile")}>
        <User size={16} /><span>个人资料</span>
      </button>
      <div className="menu-divider" />
      <button type="button" role="menuitem" className="menu-item" onClick={() => onNavigate("/workspace/profile")}>
        <Languages size={16} /><span>语言</span><ChevronRight size={14} className="menu-chevron" />
      </button>
      <div className="menu-divider" />
      <button type="button" className="menu-item is-danger" onClick={() => { onClose(); onNavigate("/welcome"); }}>
        <LogOut size={16} /><span>退出登录</span>
      </button>
    </div>
  );
}

function Sidebar({ path, collapsed, mobileOpen, accountOpen, accountRef, onToggleCollapse, onCloseMobile, onToggleAccount, onSearch, onNavigate }) {
  const isChat = path.startsWith("/workspace/chats/") && path !== "/workspace/chats/new";
  const activeId = isChat ? path.split("/").pop() : null;

  return (
    <>
      {mobileOpen ? <button type="button" aria-label="关闭侧边栏" className="sidebar-scrim" onClick={onCloseMobile} /> : null}
      <aside className={cx("sidebar", collapsed && "is-collapsed", mobileOpen && "is-open")}>
        <div className="sidebar-head">
          <span className="logo-full">KGcure</span>
          <span className="logo-mini">KG</span>
          <button type="button" className="icon-button sidebar-collapse" aria-label="切换侧边栏" onClick={onToggleCollapse}>
            <PanelLeftClose size={16} />
          </button>
          <button type="button" className="icon-button sidebar-close-mobile" aria-label="关闭侧边栏" onClick={onCloseMobile}>
            <X size={16} />
          </button>
        </div>

        <div className="sidebar-primary">
          <button type="button" className="primary-action primary-create" onClick={() => onNavigate("/workspace/chats/new")}>
            <MessageSquarePlus size={18} /><span>新对话</span>
          </button>
          <button type="button" className="primary-action primary-task" onClick={() => onNavigate("/workspace/chats/new?task=research")}>
            <Microscope size={18} /><span>新科研任务</span>
          </button>
        </div>

        <div className="sidebar-scroll">
          <nav className="sidebar-nav" aria-label="高频科研场景">
            {[
              { label: "循证搜索", icon: Search, target: "/workspace/evidence-search" },
              { label: "科研选题", icon: Lightbulb, target: "/workspace/topic-selection" },
              { label: "基金申报", icon: Award, target: "/workspace/grant-application" },
              { label: "科研绘图", icon: Palette, target: "/workspace/scientific-drawing" },
            ].map(({ label, icon: Icon, target }) => (
              <button key={label} type="button" className={cx("side-link", path === target && "is-active")} onClick={() => onNavigate(target)}>
                <Icon size={18} /><span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="sidebar-section">
            <div className="section-head">
              <span>我的科研空间</span>
              <button type="button" className="section-link" onClick={() => onNavigate("/workspace/research-space")}>全部 (1)</button>
            </div>
            <button
              type="button"
              className={cx("side-link space-link", path.startsWith("/workspace/research-space/") && "is-active")}
              onClick={() => onNavigate("/workspace/research-space/db79430b945744a4aa9b3676d21f5fba")}
            >
              <span className="dot-spacer" /><span>神经发育障碍</span>
            </button>
          </div>

          <div className="sidebar-section recent-section">
            <div className="section-head recent-head">
              <span>最近的对话</span>
              <button type="button" className="icon-button small" aria-label="搜索对话" onClick={onSearch}><Search size={14} /></button>
            </div>
            {CONVERSATIONS.map((item) => (
              <div className="conversation-row" key={item.id}>
                <button
                  type="button"
                  className={cx("conversation-link", activeId === item.id && "is-active")}
                  onClick={() => onNavigate("/workspace/chats/" + item.id)}
                >
                  {item.title}
                </button>
                <button type="button" className="icon-button more-button" aria-label="更多"><MoreHorizontal size={18} /></button>
              </div>
            ))}
          </div>
        </div>

        <div className="account-footer" ref={accountRef}>
          <button type="button" className="account-button" aria-label="账户菜单" aria-expanded={accountOpen} onClick={onToggleAccount}>
            <span className="avatar"><User size={16} /></span>
            <span className="account-info">
              <span className="account-name">周浩</span>
              <span className="account-plan">普通用户</span>
            </span>
            <ChevronDown size={16} className="account-chevron" />
          </button>
          {accountOpen ? <AccountMenu onNavigate={onNavigate} onClose={onToggleAccount} /> : null}
        </div>
      </aside>
    </>
  );
}

function ModeTabs({ mode, onChange }) {
  return (
    <nav className="mode-tabs" aria-label="工作模式">
      <span className={cx("mode-indicator", mode === "research" && "is-research")} aria-hidden="true" />
      <button type="button" aria-current={mode === "chat" ? "page" : undefined} className={cx("mode-tab", mode === "chat" && "is-active")} onClick={() => onChange("chat")}>
        <MessagesSquare size={20} /><span>自由对话</span>
      </button>
      <button type="button" aria-current={mode === "research" ? "page" : undefined} className={cx("mode-tab", mode === "research" && "is-active")} onClick={() => onChange("research")}>
        <FlaskConical size={20} /><span>科研任务</span>
      </button>
    </nav>
  );
}

function Composer({ mode, value, onChange, onSubmit, model, modelOpen, attachOpen, onToggleModel, onSelectModel, onToggleAttach, onToast }) {
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = Math.min(180, Math.max(82, el.scrollHeight)) + "px";
  }, [value]);

  return (
    <div className="composer-wrap">
      <form
        className="composer"
        onSubmit={(event) => { event.preventDefault(); onSubmit(); }}
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              onSubmit();
            }
          }}
          placeholder={mode === "chat"
            ? "提出您的医学科研学术疑问，例如：心衰合并衰弱患者有哪些最新高分临床研究热点？"
            : "输入您的科研立项想法，例如：构建一个30天再入院风险预测模型并输出方案..."}
          aria-label="输入科研问题"
          rows={2}
        />

        <div className="composer-footer">
          <div className="composer-tool">
            <button type="button" className="icon-button attach-button" aria-label="添加附件" aria-expanded={attachOpen} onClick={onToggleAttach}>
              <Paperclip size={14} />
            </button>
            {attachOpen ? (
              <div className="menu attach-menu" role="menu" aria-label="添加附件">
                <button type="button" role="menuitem" className="menu-item" onClick={() => onToast("上传文件（原型演示）")}>
                  <Upload size={16} /><span>上传文件</span>
                </button>
                <button type="button" role="menuitem" className="menu-item" onClick={() => onToast("我的文件（原型演示）")}>
                  <Folder size={16} /><span>我的文件</span>
                </button>
              </div>
            ) : null}
          </div>

          <div className="composer-spacer" />

          <div className="composer-model">
            <button type="button" className="model-button" aria-label="选择模型" aria-expanded={modelOpen} onClick={onToggleModel}>{model}</button>
            {modelOpen ? (
              <div className="menu model-menu" role="menu" aria-label="选择模型">
                <div className="menu-caption">选择模型</div>
                {models.map((item) => (
                  <button key={item.name} type="button" role="menuitemradio" aria-checked={model === item.name} className="model-option" onClick={() => onSelectModel(item.name)}>
                    <span className="model-name">{item.name}</span>
                    <span className="model-description">{item.description}</span>
                    {model === item.name ? <Check size={16} className="model-check" /> : null}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <button type="submit" className="submit-button" aria-label="提交" disabled={!value.trim()}><ArrowUp size={16} /></button>
        </div>
      </form>
      <p className="disclaimer">内容由AI生成，仅供参考</p>
    </div>
  );
}

function ShortcutGrid({ onOpen }) {
  return (
    <div className="shortcut-grid">
      {shortcuts.map(({ label, icon: Icon, color, background, description, path }) => (
        <button key={label} type="button" className="shortcut" title={description} onClick={() => onOpen(path)}>
          <span className="shortcut-icon" style={{ background, color }}><Icon size={24} strokeWidth={2} /></span>
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}

function ResearchWorkspace({ onOpen }) {
  const [activeCategory, setActiveCategory] = useState(0);

  return (
    <div className="research-sections">
      <section className="research-section">
        <div className="section-title-row">
          <h2><LayoutDashboard size={16} />我的科研空间</h2>
          <button type="button" className="view-all" onClick={() => onOpen("/workspace/research-space")}>查看全部 <ArrowRight size={14} /></button>
        </div>
        <div className="project-grid">
          <button type="button" className="project-card" onClick={() => onOpen("/workspace/research-space/db79430b945744a4aa9b3676d21f5fba")}>
            <div className="project-meta">
              <span className="status-pill">进行中</span>
              <span className="stage-count">1/10 阶段</span>
            </div>
            <div className="project-title">神经发育障碍</div>
            <div className="project-stage"><span className="stage-dot" />制定研究方案</div>
            <div className="project-enter">进入 <ArrowRight size={14} /></div>
          </button>
        </div>
      </section>

      <section className="research-section workflow-section">
        <div className="section-title-row">
          <h2><Microscope size={16} />医学科研全流程工作流支持</h2>
          <button type="button" className="view-all" onClick={() => onOpen("/workspace/workflows")}>全部工作流 <ArrowRight size={14} /></button>
        </div>

        <div className="category-row" role="tablist" aria-label="工作流分类">
          {categories.map((category, index) => (
            <button
              key={category.title}
              type="button"
              role="tab"
              aria-selected={index === activeCategory}
              className={cx("category-card", index === activeCategory && "is-active")}
              onClick={() => setActiveCategory(index)}
            >
              <span className="category-count">{category.count}</span>
              <span className="category-title">{category.title}</span>
              <span className="category-description">{category.description}</span>
            </button>
          ))}
        </div>

        <div className="workflow-grid">
          {researchWorkflows.map((workflow) => (
            <article key={workflow.title} className="workflow-card">
              <div className="workflow-meta">
                <span className="workflow-icon" style={{ background: workflow.background, color: workflow.color }}>
                  <workflow.icon size={20} />
                </span>
                <span className="workflow-category">{workflow.category}</span>
                <button
                  type="button"
                  className={cx("heart-button", workflow.favorite && "is-on")}
                  aria-label={workflow.favorite ? "取消收藏工作流" : "收藏工作流"}
                  onClick={() => onOpen("heart:" + workflow.title)}
                >
                  <HeartIcon filled={workflow.favorite} />
                </button>
              </div>
              <h3>{workflow.title}</h3>
              <p>{workflow.description}</p>
              <button type="button" className="workflow-enter" onClick={() => onOpen("workflow:" + workflow.title)}>
                进入工作流 <ArrowRight size={14} />
              </button>
            </article>
          ))}
        </div>

        <button type="button" className="workflow-more" onClick={() => onOpen("/workspace/workflows")}>
          查看科研选题与方案设计全部16项工作流 <ArrowRight size={14} />
        </button>
      </section>
    </div>
  );
}

function SearchDialog({ onClose, onNavigate }) {
  const inputRef = useRef(null);
  useEffect(() => { inputRef.current?.focus(); }, []);

  return (
    <div className="modal-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="search-dialog" role="dialog" aria-modal="true" aria-label="对话搜索">
        <div className="dialog-head">
          <h2>对话搜索</h2>
          <button type="button" className="icon-button" aria-label="关闭" onClick={onClose}><X size={16} /></button>
        </div>
        <input ref={inputRef} className="search-input" placeholder="搜索对话" aria-label="搜索对话" />
        <div className="search-results">
          {CONVERSATIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="search-result"
              onClick={() => { onClose(); onNavigate("/workspace/chats/" + item.id); }}
            >
              <span className="result-title">{item.title}</span>
              <span className="result-meta">3 天前</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function NewChatPage({ mode, onNavigate, onToast }) {
  const [value, setValue] = useState("");
  const [model, setModel] = useState("SHUYU Pro");
  const [modelOpen, setModelOpen] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const composerRef = useRef(null);

  useEffect(() => {
    function onPointer(event) {
      if (composerRef.current && !composerRef.current.contains(event.target)) {
        setModelOpen(false);
        setAttachOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, []);

  function submit() {
    if (!value.trim()) return;
    setValue("");
    setModelOpen(false);
    setAttachOpen(false);
    onToast("原型演示：已进入多步骤科研会话");
    onNavigate("/workspace/chats/d6c2cf5e-73a8-4ec2-999e-07ff5c2f2943");
  }

  function openShortcut(target) {
    if (!target) { onToast("原型演示：打开快捷工作流"); return; }
    if (target.startsWith("workflow:")) { onNavigate("/workspace/workflows/template/35a3e188211447888f499c11d0b90345"); return; }
    if (target.startsWith("heart:")) { onToast("已更新收藏状态（原型演示）"); return; }
    onNavigate(target);
  }

  return (
    <div className={cx("page", mode === "research" && "is-research")}>
      <div className="hero">
        <ModeTabs
          mode={mode}
          onChange={(next) => {
            onNavigate(next === "research" ? "/workspace/chats/new?task=research" : "/workspace/chats/new");
            setModelOpen(false);
            setAttachOpen(false);
          }}
        />

        {mode === "chat" ? (
          <>
            <h1 className="hero-title">从一个问题，到真正的<span>科研成果</span></h1>
            <p className="hero-subtitle">专为医学科研设计的一站式 AI 科研系统，把证据、选题、设计、分析、科研产出和完整项目连接起来，帮你从问题持续推进到成果。</p>
          </>
        ) : (
          <>
            <h1 className="hero-title">从一个假设，到系统的<span>科研全流程</span></h1>
            <p className="hero-subtitle">专为医学科研深度任务打造的全自主 AI 工作流，把方案设计、数据清洗、统计建模、成果交付与阶段认定连接起来。</p>
          </>
        )}

        <div ref={composerRef}>
          <Composer
            mode={mode}
            value={value}
            onChange={setValue}
            onSubmit={submit}
            model={model}
            modelOpen={modelOpen}
            attachOpen={attachOpen}
            onToggleModel={() => { setModelOpen((open) => !open); setAttachOpen(false); }}
            onSelectModel={(next) => { setModel(next); setModelOpen(false); }}
            onToggleAttach={() => { setAttachOpen((open) => !open); setModelOpen(false); }}
            onToast={onToast}
          />
        </div>

        {mode === "chat" ? <ShortcutGrid onOpen={openShortcut} /> : <ResearchWorkspace onOpen={openShortcut} />}
      </div>
    </div>
  );
}

const CAPABILITY_DETAIL_PATH = /^\/workspace\/(skills|agents)\/[^/]+$/;
const LEGACY_DETAIL_PATH = /^\/workspace\/workflows\/template\/([^/]+)$/;

export function App() {
  const router = useRouter();
  const legacyDemoRoute = router.path === conversationDemosPath;
  const legacyScene = conversationScenes.find(scene => scene.id === router.get('scene')) ?? publicConversationScene;
  const legacyDemoId = router.get('scene') === 'case' ? defaultCaseDemoId : conversationSceneId(legacyScene);
  const path = legacyDemoRoute ? '/workspace/chats/' + legacyDemoId : router.path;
  const activeConversationScene = conversationScenes.find(scene => path === '/workspace/chats/' + conversationSceneId(scene));
  const conversationLaunch = window.history.state?.conversationLaunch;
  useEffect(() => {
    if (!legacyDemoRoute) return;
    const query = new URLSearchParams(router.search);
    query.delete('scene');
    router.navigate(path + (query.size ? '?' + query.toString() : ''), { replace: true });
  }, [legacyDemoRoute, path, router.search, router.navigate]);
  const previewTier = router.get('preview');
  const memberPreview = router.get('space-preview') === 'member';
  const approvalPreview = path === '/workspace/approvals' && router.get('approval-preview') === '1';
  const spaceActor = memberPreview ? spaceMemberPreview : spaceOwnerPreview;
  const tier = previewMembershipTier(previewTier);
  const [favoriteIds, setFavoriteIds] = useState(readCapabilityFavorites);
  useEffect(() => {
    const sync = event => {
      if (event.storageArea === localStorage && isCapabilityFavoriteStorageEvent(event)) {
        setFavoriteIds(readCapabilityFavorites());
      }
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  function updateFavorite(id, saved) {
    try {
      writeCapabilityFavorite(id, saved);
      setFavoriteIds(readCapabilityFavorites());
      return true;
    } catch {
      showToast('当前浏览器无法保存收藏');
      return false;
    }
  }
  const [localSessions,setLocalSessions]=useState(()=>{try{return JSON.parse(localStorage.getItem('kgcure-sessions-v2')||'[]');}catch{return [];}});
  const [spaces,setSpaces]=useState(initialResearchSpaces);
  const [spaceSettingsId,setSpaceSettingsId]=useState(null);
  const {requests:downloadRequests,submit:submitDownloadRequest,resolve:resolveDownloadRequest}=useSpaceDownloadRequests(approvalPreview);
  const accessibleSpaces=memberPreview ? spaces.filter(space=>spaceMembers(space).some(member=>member.id===spaceActor.id)) : spaces;
  const settingsSpace=spaces.find(space=>space.id===spaceSettingsId&&spaceOwnerId(space)===spaceActor.id);
  const incomingRequests=downloadRequests.filter(request=>request.ownerId===spaceActor.id&&
    (approvalPreview||spaces.some(space=>space.id===request.spaceId&&spaceOwnerId(space)===spaceActor.id)));
  const pendingApprovalCount=incomingRequests.filter(request=>request.status==='pending').length;
  const ownRequests=downloadRequests.filter(request=>request.requesterId===spaceActor.id);
  useEffect(()=>{
    function syncSpaces(event) {
      if(event.key==='kgcure-spaces-v2')setSpaces(initialResearchSpaces());
    }
    window.addEventListener('storage',syncSpaces);
    return ()=>window.removeEventListener('storage',syncSpaces);
  },[]);
  const [libraryFiles,setLibraryFiles]=useState(()=>{try{return JSON.parse(localStorage.getItem('kgcure-file-library-files-v1')||'[]');}catch{return [];}});
  const [historyOverrides,setHistoryOverrides]=useState(()=>{try{return JSON.parse(localStorage.getItem('kgcure-history-overrides')||'{}');}catch{return {};}});
  useEffect(()=>localStorage.setItem('kgcure-history-overrides',JSON.stringify(historyOverrides)),[historyOverrides]);
  const demoHistory = conversationDemoHistory.filter(item => !historyOverrides[item.id]?.hidden)
    .map(item => ({ ...item, title: historyOverrides[item.id]?.title ?? item.title }));
  const searchableHistory = [...demoHistory, ...localSessions.filter(item => !historyOverrides[item.id]?.hidden)];
  useEffect(()=>{localStorage.setItem('kgcure-sessions-v2',JSON.stringify(localSessions));},[localSessions]);
  useEffect(()=>{localStorage.setItem('kgcure-spaces-v2',JSON.stringify(spaces));},[spaces]);
  useEffect(()=>{localStorage.setItem('kgcure-file-library-files-v1',JSON.stringify(libraryFiles));},[libraryFiles]);
  useEffect(()=>{
    let saved=[];
    try { saved=JSON.parse(localStorage.getItem('kgcure-spaces-v2')||'[]'); } catch { return; }
    if(!Array.isArray(saved))return;
    const retired=saved.filter(space=>space?.id==='personal'||space?.isDefault||space?.name==='默认空间'||String(space?.name||'').trim().toLowerCase()==='test');
    if(!retired.length)return;
    const preserved=retired.flatMap(space=>(space.files||[]).map(file=>({...file,source:file.source||'历史空间文件',spaceName:'我的文件库'})));
    setLibraryFiles(current=>{
      const known=new Set(current.map(file=>file.id));
      const additions=preserved.filter(file=>!known.has(file.id));
      return additions.length?[...additions,...current]:current;
    });
  },[]);
  const attachmentLibrary = libraryAttachmentFiles(localSessions, libraryFiles);
  const libraryFileCount = attachmentLibrary.length;
  const composerSources = {
    spaces,
    library: attachmentLibrary,
    filesBySpace: Object.fromEntries(spaces.map(space => [space.id, researchSpaceFiles(space, localSessions)
      .filter(file => !space.hiddenRecordIds?.includes(file.id))
      .map(file => ({ ...file, name:space.recordNames?.[file.id] || file.name,
        folderId:researchRecordFolderId(space,file.id,file.folderId) }))])),
  };
  const [collapsed, setCollapsed] = useState(false);
  const [filePreview, setFilePreview] = useState(null);
  const fileRoute = path + router.search;
  const currentFile = filePreview?.route === fileRoute ? filePreview : null;
  useEffect(() => { setFilePreview(null); }, [fileRoute]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [conversationShare, setConversationShare] = useState(null);
  const demoTranscripts = useRef(new Map());
  const rememberDemoTranscript = useCallback(transcript => demoTranscripts.current.set(transcript.id, transcript), []);
  const [toast, setToast] = useState(null);
  const [resetUsed, setResetUsed] = useState(false);
  const [verificationPreview, setVerificationPreview] = useState(null);
  const [restrictedAgent, setRestrictedAgent] = useState(null);
  const accountRef = useRef(null);
  const scrollRef = useRef(null);
  const toastTimer = useRef(null);

  function showToast(message) {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  }

  function saveDelivery(file, spaceId, folderId, sessionId) {
    if (!spaceId || spaceId === 'personal') {
      const id = 'library:' + (sessionId || 'design-preview') + ':' + file.id;
      const hasContent = typeof file.content === 'string';
      const record = {...file, id, sessionId, author:'周浩', date:Date.now(), source:'对话交付', spaceName:'我的文件库'};
      setLibraryFiles(current => current.some(item => item.id === id) ? current : [record, ...current]);
      showToast((hasContent ? '文件已保存到' : '文件记录已保存到') + '我的文件库');
      return;
    }
    const space = spaces.find(item => item.id === spaceId);
    if (!space) return showToast('此科研空间已不存在');
    const folder = space.folders?.find(item => item.id === folderId);
    if (folderId && !folder) return showToast('此项目文件夹已不存在');
    const destination = [space.name, folder?.name].filter(Boolean).join(' - ');
    const session = localSessions.find(item => item.id === sessionId);
    const sourceId = 'delivery:' + (sessionId || 'design-preview') + ':' + file.id;
    const sameFolder = (target, id, currentFolder) =>
      (researchRecordFolderId(target,id,currentFolder) || null) === (folderId || null);
    const alreadySaved = target => target.files.some(item =>
      (item.id === sourceId || item.deliverySourceId === sourceId) && sameFolder(target, item.id, item.folderId));
    if (alreadySaved(space) || (session?.space === spaceId && session.files.some(item =>
      item.id === file.id && sameFolder(space, item.id, session.origin?.folderId)))) {
      return showToast('「' + destination + '」中已有此文件');
    }
    const hasContent = typeof file.content === 'string';
    const record = {...file, id:sourceId + ':' + crypto.randomUUID(), deliverySourceId:sourceId, sessionId,
      folderId, author:'周浩', date:Date.now(), source:hasContent ? '对话交付' : '历史交付文件记录'};
    setSpaces(current => current.map(item => item.id === spaceId && !alreadySaved(item)
      ? {...item, files:[...item.files, record]} : item));
    showToast((hasContent ? '文件已保存到「' : '文件记录已保存到「') + destination + '」');
  }

  function navigate(target, options) {
    if (target === "/welcome") {
      setVerificationPreview(null);
      router.navigate("/");
      setMobileOpen(false);
      setAccountOpen(false);
      return;
    }
    const url = new URL(target, window.location.origin);
    if (previewTier && url.pathname.startsWith('/workspace') && !url.searchParams.has('preview')) {
      url.searchParams.set('preview', tier);
    }
    if (memberPreview && url.pathname.startsWith('/workspace')) url.searchParams.set('space-preview', 'member');
    if (approvalPreview && url.pathname === '/workspace/approvals') url.searchParams.set('approval-preview', '1');
    router.navigate(url.href, options);
    setRestrictedAgent(null);
    setMobileOpen(false);
    setAccountOpen(false);
  }

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
    setMobileOpen(false);
    setAccountOpen(false);
  }, [path]);

  useEffect(() => () => { if (toastTimer.current) window.clearTimeout(toastTimer.current); }, []);

  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") {
        setAccountOpen(false);
        setSearchOpen(false);
        setMobileOpen(false);
      }
    }
    function onPointer(event) {
      if (accountRef.current && !accountRef.current.contains(event.target)) setAccountOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, []);

  useEffect(() => {
    const legacy = path.match(LEGACY_DETAIL_PATH);
    const item = legacy && capabilityById(legacy[1]);
    const detail = CAPABILITY_DETAIL_PATH.test(path);
    if (!item && !(detail && router.get('view') === 'catalog')) return;
    const params = new URLSearchParams(router.search);
    if (params.get('view') === 'catalog') params.delete('view');
    const search = params.size ? '?' + params.toString() : '';
    router.navigate((item ? capabilityPath(item) : path) + search, { replace: true });
  }, [path, router.search, router.navigate, router.get]);

  const mode = router.get("task") === "research" ? "research" : "chat";
  const isCase = path.startsWith("/workspace/workflows/") && path.includes("/cases/") && !capabilityById(path.split("/")[4]);
  const isProxyPay = path.startsWith('/proxy-pay/');
  const isChat = path.startsWith("/workspace/chats/") && path !== "/workspace/chats/new";
  const isHome = path === "/workspace" || path === "/workspace/chats/new";
  const demoItem = path.startsWith(capabilityDemoPrefix) ? capabilityById(path.slice(capabilityDemoPrefix.length)) : null;
  const demo = demoItem && capabilityDemos[demoItem.id];
  const isStore = ["/workspace/skills", "/workspace/agents", CAPABILITY_SEARCH_PATH, "/workspace/workflows", "/workspace/research-space"].includes(path);
  const isFirstLevel = isHome || ["/workspace/evidence-search", "/workspace/topic-selection", "/workspace/grant-application", "/workspace/scientific-drawing", "/workspace/skills", "/workspace/agents", "/workspace/research-space", "/workspace/workflows"].includes(path);

  function requireCapabilityAccess(ability) {
    const item = typeof ability === 'string' ? capabilityById(ability) : ability;
    if (canUseCapability(item, tier)) return true;
    setRestrictedAgent(item);
    return false;
  }

  function startTask(data={}) {
    if (!requireCapabilityAccess(data.ability)) return false;
    const session=makeSession(data);
    if(data.author)session.author=data.author;
    setLocalSessions(items=>[session,...items]);
    navigate('/workspace/chats/'+session.id);
  }
  function spaceAction(type,item){
    if(!item)return;
    if(type==='settings'){
      setSpaceSettingsId(item.id);
      return;
    }
    if(type==='pin'){
      setSpaces(current=>{
        const updated=current.map(space=>space.id===item.id?{...space,pinned:!space.pinned}:space);
        return [...updated.filter(space=>space.pinned),...updated.filter(space=>!space.pinned)];
      });
      showToast(item.pinned?'已取消置顶「'+item.name+'」':'已置顶「'+item.name+'」');
      return;
    }
    if(type==='delete' && spaceOwnerId(item)===spaceActor.id){
      const deleted=spaces.find(space=>space.id===item.id);
      if(!deleted)return;
      rememberOriginalSpaceDeletion(item.id);
      setSpaceSettingsId(current=>current===item.id?null:current);
      const deletedSessionFiles=localSessions.filter(session=>session.space===item.id).flatMap(session=>session.files||[]);
      const preservedFiles=[...(deleted.files||[]),...deletedSessionFiles]
        .filter((file,index,items)=>items.findIndex(candidate=>candidate.id===file.id)===index)
        .map(file=>({...file,source:file.source||'科研空间文件',spaceName:deleted.name}));
      setLibraryFiles(current=>{
        const known=new Set(current.map(file=>file.id));
        const additions=preservedFiles.filter(file=>!known.has(file.id));
        return additions.length?[...additions,...current]:current;
      });
      setSpaces(current=>{
        return current.filter(space=>space.id!==item.id);
      });
      setLocalSessions(items=>items.map(session=>session.space===item.id?{...session,space:null,origin:session.origin?{...session.origin,folderId:undefined}:session.origin}:session));
      showToast('空间已删除，文件仍可在「我的文件库」中查看');
      if(path.startsWith('/workspace/research-space/'+item.id))navigate('/workspace/research-space');
    }
  }
  function openNewSpace(){
    if(memberPreview)return navigate('/workspace/research-space');
    setMobileOpen(false);
    setSpaceSettingsId('new');
  }
  function createSpace(settings){
    const id=crypto.randomUUID();
    const space={id,ownerId:spaceActor.id,...settings,members:[{...spaceActor,role:'管理员'}],capabilityIds:[],folders:[DEFAULT_PROJECT_FOLDER],files:[]};
    const created=addSpaceLog(space,spaceActor,'创建科研空间',settings.name,Date.now());
    setSpaces(current=>[...current,created]);
    setSpaceSettingsId(null);
    navigate('/workspace/research-space/'+id);
  }
  function saveSpaceSettings(settings,removed){
    const date=Date.now();
    setSpaces(current=>current.map(space=>space.id===settingsSpace.id
      ? applyResearchSpaceSettings(space,spaceActor,settings,removed,date) : space));
    setSpaceSettingsId(null);
    showToast('科研空间设置已保存');
  }
  function requestSpaceDownload(space,file){
    try {
      const submitted=submitDownloadRequest(space,file,spaceActor);
      if(submitted)showToast('下载申请已提交');
      return submitted;
    } catch {
      showToast('暂无法提交申请，请重试');
      return false;
    }
  }
  function reviewSpaceDownload(request,status){
    try {
      const resolved=resolveDownloadRequest(request.id,status,spaceActor.id);
      showToast(resolved?(status==='approved'?'已通过下载申请':'已驳回下载申请'):'该申请已处理');
    } catch {
      showToast('暂无法保存审批结果，请重试');
    }
  }
  function getDemoTitle(scene) {
    return historyOverrides[conversationSceneId(scene)]?.title ?? scene.title;
  }
  function openConversationShare(transcript, { link = false } = {}) {
    setConversationShare({ transcript, link: link ? window.location.origin + sitePath('/workspace/chats/' + transcript.id) : '' });
  }
  async function copyConversationLink() {
    try {
      await navigator.clipboard.writeText(conversationShare.link);
      showToast('已复制演示链接');
    } catch {
      showToast('请选中并复制演示链接');
    }
  }
  function branchConversation({ title, model, messages, files }) {
    const session = { ...makeSession({ model }), title: `${title}（分支）`, messages, files };
    setLocalSessions(items => [session, ...items]);
    navigate('/workspace/chats/' + session.id);
  }
  function sessionAction(type, item, value) {
    if(type==='rename'){
      setHistoryOverrides(values=>({...values,[item.id]:{...values[item.id],title:value}}));
      setLocalSessions(values=>values.map(session=>session.id===item.id?{...session,title:value}:session));
      return;
    }
    if(type==='hide'){
      setHistoryOverrides(values=>({...values,[item.id]:{...values[item.id],hidden:true}}));
      return;
    }
    const source = localSessions.find(session => session.id === item.id) ?? demoTranscripts.current.get(item.id);
    const scene = conversationScenes.find(scene => conversationSceneId(scene) === item.id);
    const capabilityId = scene?.ability ?? (item.id === defaultCaseDemoId ? item.id.slice('demo-'.length) : undefined);
    const request = scene?.prompt ?? capabilityDemos[capabilityId]?.request;
    const transcript = { ...(source ?? { id: item.id, messages: request ? [{ id: 'request', role: 'user', text: request, capabilityId }] : [] }), title: item.title };
    if (type === 'export') downloadConversation(transcript, value);
    if (type === 'share') {
      openConversationShare(transcript, { link: conversationDemoHistory.some(entry => entry.id === item.id) });
    }
  }
  function runCapability(item, { text = '', attachments = [], model } = {}) {
    const scene = conversationScenes.find(candidate => candidate.id === item.kind);
    if (!scene || !requireCapabilityAccess(item)) return false;
    const target = '/workspace/chats/' + conversationSceneId(scene) + '?ability=' + encodeURIComponent(item.id);
    navigate(target, { state: {
      conversationDemoEntry: true,
      conversationLaunch: { id: crypto.randomUUID(), sceneId: scene.id, ability: item.id, text: text.trim(), attachments, model },
    }});
    return true;
  }
  function openCapabilityDemo(id, search = '') {
    navigate(capabilityDemoPath(id) + search, { state: { capabilityDemoEntry: true } });
  }
  function openTaskCaseDemo() {
    openCapabilityDemo('sci-paper-evidence-review');
  }
  function exitCapabilityDemo() {
    if (window.history.state?.capabilityDemoEntry || window.history.state?.conversationDemoEntry) window.history.back();
    else navigate('/workspace/chats/new', { replace: true });
  }
  function openConversationNavigation() {
    setCollapsed(false);
    setMobileOpen(true);
  }
  const hasBillingMembership = tier !== 'free';

  function renderStandard() {
    if (path === CAPABILITY_SEARCH_PATH) return <CapabilitySearch onNavigate={navigate} onToast={showToast}/>;
    if (isHome) return <BusinessHome key={router.search} onStart={data => data.ability ? runCapability(data.ability, data) : startTask(data)}
      onNavigate={navigate} onToast={showToast} onRequireCapability={requireCapabilityAccess}
      onDemo={openTaskCaseDemo}/>;
    if (path === "/workspace/skills" || path === "/workspace/agents") return <CapabilityStore onRecommend={task=>startTask({text:'我希望'+task.name+'，请先帮我推荐合适的科研能力。',origin:{category:task.category}})} key={path} kind={path.endsWith('skills')?'skill':'agent'} onNavigate={navigate} onToast={showToast}/>;
    if (path === '/workspace/contribute') {
      const kind = router.get('kind') === 'agent' ? 'agent' : 'skill';
      return <ContributionPage key={kind} kind={kind} onToast={showToast}/>;
    }
    if (path.startsWith('/workspace/cases/')) {const [, , ,abilityId,caseId]=path.split('/');return <CapabilityCase item={capabilityById(abilityId)} caseId={caseId} onNavigate={navigate} onRun={runCapability}/>;}
    if (path === EVALUATION_PATH) return <ReviewDocument kind="evaluation" mode={router.get('mode')} title="科研能力评测标准"/>;
    if (CAPABILITY_DETAIL_PATH.test(path)) {
      const id = path.split('/').at(-1);
      const isSkill = path.startsWith('/workspace/skills/');
      const item = capabilityById(id) || (isSkill && COMMUNITY_SKILL_EXAMPLES.find(example => example.id === id));
      if (!item || item.kind !== (isSkill ? 'skill' : 'agent')) {
        return <div className="view ds-page-empty"><h1>未找到该能力</h1><button onClick={() => navigate(isSkill ? '/workspace/skills' : '/workspace/agents')}>返回商店</button></div>;
      }
      if (!hasPreviewDetail(item)) {
        return <div className="view ds-page-empty"><h1>暂无接入</h1><p>{item.name}</p>
          <Button onClick={() => navigate(isSkill ? '/workspace/skills' : '/workspace/agents')}>返回频道</Button></div>;
      }
      const unrated = isSkill && router.get('assessment') === 'unrated';
      return <ReviewDocument key={item.id + ':' + unrated} kind={item.kind} title={item.name} item={item} unrated={unrated}
        canLaunch={canUseCapability(item, tier)}
        onRun={item.examples ? () => navigate('/workspace/chats/new?ability=' + item.id) : runCapability}
        favorite={favoriteIds.has(item.id)} onFavorite={updateFavorite}
        onTag={tag => navigate(capabilitySearchPath(item.kind, tag), { state: { capabilitySearchEntry: true } })}
        onDemo={capabilityDemos[item.id] ? ability => openCapabilityDemo(ability.id, router.search) : undefined}
        onCase={(ability, entry) => {
          if (ability.examples) {
            navigate('/workspace/chats/new?ability=' + ability.id + '&case=' + (ability.reviewCases.indexOf(entry) + 1));
            return;
          }
          if (typeof entry === 'string') {
            if (capabilityDemos[ability.id] && entry === ability.reviewCases?.[0]) openCapabilityDemo(ability.id, router.search);
            else runCapability(ability, { text: `请参考「${entry}」演示一次科研任务。` });
          } else {
            navigate('/workspace/cases/' + ability.id + '/' + entry.id + router.search);
          }
        }}/>;
    }
    if (path === "/workspace/evidence-search") return <ServicePage key="evidence" kind="evidence" onDemo={openTaskCaseDemo} onStart={startTask} onToast={showToast} />;
    if (path === "/workspace/topic-selection") return <ServicePage key="topic" kind="topic" onDemo={openTaskCaseDemo} onStart={startTask} onToast={showToast} />;
    if (path === "/workspace/grant-application") return <ServicePage key="grant" kind="grant" onDemo={openTaskCaseDemo} onStart={startTask} onToast={showToast} />;
    if (path === "/workspace/scientific-drawing") return <DrawingPage onStart={startTask} onOpenChat={() => navigate("/workspace/chats/e9dd87e0-b232-479d-b0a9-5ba249a76a78")} onToast={showToast} />;
    if (path === "/workspace/research-space") return <ResearchSpaces spaces={accessibleSpaces} actor={spaceActor} onSpaces={setSpaces} sessions={localSessions} onNavigate={navigate} onToast={showToast} fileCount={libraryFileCount} onNewSpace={openNewSpace}/>;
    if (path.startsWith("/workspace/research-space/")) return <ResearchSpaces key={path} spaces={accessibleSpaces} actor={spaceActor} onSettings={setSpaceSettingsId} onStart={startTask} requests={downloadRequests} onRequestDownload={requestSpaceDownload} onSpaces={setSpaces} sessions={localSessions} attachmentLibrary={attachmentLibrary} onNavigate={navigate} spaceId={path.split('/').at(-1)} onToast={showToast}/>;
    if (path === "/workspace/workflows") return <CapabilityStore onRecommend={task=>startTask({text:task.name,origin:{category:task.category}})} key="legacy-agents" kind="agent" onNavigate={navigate} onToast={showToast}/>;
    if (path.startsWith("/workspace/workflows/template/")) {
      const sourceId=path.split('/')[4],item=capabilityById(sourceId);
      if(item&&path.includes('/cases/'))return <CapabilityCase item={item} caseId={path.split('/').at(-1)} onNavigate={navigate} onRun={runCapability}/>;
      if(item)return null;
      return (
        <WorkflowDetail
          onBack={() => navigate("/workspace/workflows")}
          onRun={() => runCapability(capabilityById('35a3e188211447888f499c11d0b90345'))}
          onCase={() => navigate("/workspace/workflows/template/35a3e188211447888f499c11d0b90345/cases/2cc847b8-ad85-41ba-af44-822c77e69250")}
          onToast={showToast}
        />
      );
    }
    if (path === "/workspace/my-files") return <MyFiles sessions={localSessions} libraryFiles={libraryFiles}
      onAddFiles={files => setLibraryFiles(current => [...files, ...current])} onToast={showToast} />;
    if (path === '/workspace/my-favorites') {
      const items = [...favoriteIds].map(id => capabilityById(id) || COMMUNITY_SKILL_EXAMPLES.find(item => item.id === id)).filter(Boolean);
      return <MyFavorites kind={router.get('kind') === 'agent' ? 'agent' : 'skill'} items={items}
        onNavigate={navigate} onFavorite={updateFavorite} onToast={showToast}/>;
    }
    if (path === "/workspace/profile") return <ProfilePage onToast={showToast}
      verified={router.get('verification') === 'verified'}
      verification={verificationPreview}
      onVerify={() => navigate('/workspace/profile/verification')} />;
    if (path === "/workspace/profile/verification") return <PersonalVerification onSubmit={summary => {
      setVerificationPreview(summary);
      setToast(null);
      navigate('/workspace/profile?verification=submitted');
    }} />;
    if (path === "/workspace/membership" || path === "/workspace/account-quota") {
      const view = (router.get("view") === "points" || path === "/workspace/account-quota") ? "points" : "member";
      return <BillingUsage
        view={view}
        tier={tier}
        resetUsed={resetUsed}
        onUseReset={() => setResetUsed(true)}
        showRecords={router.get("section") === "records"}
        onViewChange={next => navigate(next === 'points' ? '/workspace/membership?view=points' : '/workspace/membership')}
        onPlans={() => navigate('/workspace/membership-plans')}
        onRecharge={() => navigate('/workspace/recharge')}
        onToast={showToast}
      />;
    }
    if (path === "/workspace/membership-plans") {
      return <MembershipPlans tier={tier}
        onCheckout={plan => navigate('/workspace/membership/checkout?plan=' + plan + '&months=1')}
        onBack={() => navigate('/workspace/membership')} />;
    }
    if (path === "/workspace/membership/checkout") {
      return <Checkout plan={router.get("plan") || "BASIC"} tier={tier}
        onBack={() => navigate('/workspace/membership-plans')} onToast={showToast} />;
    }
    if (path === "/workspace/recharge") {
      return <Recharge onBack={() => navigate('/workspace/membership?view=points')}
        onRecords={() => navigate('/workspace/membership?view=points&section=records')}
        onToast={showToast} />;
    }
    if (path === "/workspace/approvals") return <Approvals incoming={incomingRequests} outgoing={ownRequests} onResolve={reviewSpaceDownload} onFiles={() => navigate("/workspace/my-files")} />;

    return (
      <div className="page">
        <div className="not-found">
          <h1>页面待克隆</h1>
          <p>这个入口还没有对应的原型页面。</p>
          <button type="button" className="workflow-enter" onClick={() => navigate("/workspace/chats/new")}>回到首页 <ArrowRight size={14} /></button>
        </div>
      </div>
    );
  }

  function getChatDelivery(id, demoReport = false) {
    return {
      spaces,
      previewOpen: currentFile?.id === id,
      onPreview: file => {
        setMobileOpen(false);
        setFilePreview({ id, route: fileRoute, file, demoReport });
      },
      onClosePreview: () => setFilePreview(null),
      onSave:(file, spaceId, folderId) => saveDelivery(file, spaceId, folderId, id),
      onNewSpace:() => {
        navigate('/workspace/research-space');
        showToast('请在科研空间页新建空间');
      },
    };
  }

  function renderChat() {
    const id = path.split("/").pop();
    const session=localSessions.find(x=>x.id===id);
    const delivery = getChatDelivery(id);
    if (demo) return <CapabilityDemo key={id} item={demoItem} demo={demo} historyTitle={historyOverrides[id]?.title}
      delivery={delivery} onExit={exitCapabilityDemo} onOpenNav={openConversationNavigation} onShare={openConversationShare}
      onBranch={branchConversation} onSnapshot={rememberDemoTranscript} onRun={() => runCapability(demoItem, { text: demo.request })}/>;
    const conversationDemo = researchConversationDemos.find(item => item.id === id);
    if (conversationDemo) return <ResearchConversationDemo key={id} definition={conversationDemo} tier={tier}
      onRequireCapability={requireCapabilityAccess} onNavigate={navigate} delivery={delivery}/>;
    if(session)return <ResearchConversation key={id} session={session} tier={tier} onRequireCapability={requireCapabilityAccess} onUpdate={next=>setLocalSessions(items=>items.map(x=>x.id===next.id?{...next,updatedAt:Date.now()}:x))} onNavigate={navigate} delivery={delivery}/>;
    if (id === "e9dd87e0-b232-479d-b0a9-5ba249a76a78") return <DrawingChat onToast={showToast} delivery={delivery} />;
    if (id === "d00e51b8-6552-4d64-9042-9c537a7f8c61") {
      return <WorkflowAssistantChat onOpenWorkflow={() => navigate("/workspace/workflows/template/35a3e188211447888f499c11d0b90345")} onToast={showToast} />;
    }
    if(!["d6afecac-2d0c-49e5-952f-ea432738f373","d6c2cf5e-73a8-4ec2-999e-07ff5c2f2943"].includes(id))return <div className="ds-page-empty"><h1>当前没有此对话的本地记录</h1><p>请从历史列表打开已有会话，或创建新任务。</p><button className="sp-button" onClick={()=>navigate("/workspace/chats/new")}>创建新任务</button></div>;
    return <MultiStepChat key={id} title={id === "d6afecac-2d0c-49e5-952f-ea432738f373" ? "工作流全流程展示" : undefined} onToast={showToast} delivery={delivery} />;
  }

  if (isProxyPay) return <div className="app-bare"><ProxyPay/></div>;

  if (path === "/design-system") return <ComposerSources.Provider value={composerSources}><DesignPreview delivery={{
    spaces,
    onSave:saveDelivery,
    onNewSpace:() => {
      navigate('/workspace/research-space');
      showToast('请在科研空间页新建空间');
    },
  }} />{toast && <div className="toast" role="status">{toast}</div>}</ComposerSources.Provider>;

  if (path === '/login') {
    return <Login onBack={() => navigate('/')} onLogin={() => navigate('/workspace')}/>;
  }

  if (path === '/' || path === '/welcome') {
    return (
      <div className="app-bare">
        <LandingPage onLogin={target => navigate(typeof target === 'string' ? target : '/login')}/>
        {toast ? <div className="toast" role="status">{toast}</div> : null}
      </div>
    );
  }

  if (isCase) {
    return (
      <div className="app-bare">
        <WorkflowCase
          onExit={() => navigate("/workspace/workflows/template/35a3e188211447888f499c11d0b90345")}
          onRun={() => runCapability(capabilityById('35a3e188211447888f499c11d0b90345'))}
          onToast={showToast}
        />
        {toast ? <div className="toast" role="status">{toast}</div> : null}
      </div>
    );
  }

  return (
    <ComposerSources.Provider value={composerSources}>
    <BusinessFrame path={path} inlineChatNavigation={Boolean(activeConversationScene || demo)} filePreviewOpen={Boolean(currentFile)} account={spaceActor} approvalCount={pendingApprovalCount} accountTier={tier} accountQuotaRemaining={hasBillingMembership ? (resetUsed ? 100 : SAMPLE_QUOTA_REMAINING) : null} collapsed={collapsed} mobileOpen={mobileOpen} onCollapsed={setCollapsed} onMobileOpen={setMobileOpen} onNavigate={navigate} onSearch={() => setSearchOpen(true)} onNotice={showToast} sessions={demoHistory} onSessionAction={sessionAction} onSpaceAction={spaceAction} onNewSpace={openNewSpace} spaces={accessibleSpaces}>
      <ConversationDemos activeScene={activeConversationScene} launch={conversationLaunch} getDelivery={scene => getChatDelivery(conversationSceneId(scene), true)}
        getTitle={getDemoTitle} onBack={exitCapabilityDemo} onOpenNav={openConversationNavigation} onShare={openConversationShare}
        onOpenDemo={scene => navigate('/workspace/chats/' + conversationSceneId(scene), { state: { conversationDemoEntry: true } })}
        onBranch={branchConversation} onSnapshot={rememberDemoTranscript}/>
      {!activeConversationScene && (isChat ? renderChat() : isStore ? <SecondaryPageShell key={path} path={path} firstLevel onNavigate={navigate} onToast={showToast} scrollRef={scrollRef}>{renderStandard()}</SecondaryPageShell> : isFirstLevel ? <div className={cx("page-scroll",isHome&&"ds-business-home-scroll","ds-first-level")} ref={scrollRef}>{renderStandard()}</div> : <SecondaryPageShell key={path} path={path} onNavigate={navigate} onToast={showToast} scrollRef={scrollRef}>{renderStandard()}</SecondaryPageShell>)}
      {currentFile && <ConversationFilePreview key={currentFile.file.id} file={currentFile.file} demoReport={currentFile.demoReport}
        onNotice={showToast} onClose={() => setFilePreview(null)}/>}
      {spaceSettingsId==='new'&&!memberPreview&&<ResearchSpaceSettings onSave={createSpace} onClose={()=>setSpaceSettingsId(null)}/>}
      {settingsSpace&&<ResearchSpaceSettings key={settingsSpace.id} space={settingsSpace} onSave={saveSpaceSettings} onClose={()=>setSpaceSettingsId(null)} onToast={showToast} onDelete={()=>spaceAction('delete',settingsSpace)}/>}
      {searchOpen ? <HistorySearch sessions={searchableHistory} onClose={() => setSearchOpen(false)} onChoose={item=>{setSearchOpen(false);navigate("/workspace/chats/"+item.id,{state:{conversationDemoEntry:true}});}}/> : null}
      {conversationShare && <Modal title="分享对话" onClose={() => setConversationShare(null)}>
        {conversationShare.link ? <label className="sp-field"><span>演示链接</span>
          <input readOnly value={conversationShare.link} onFocus={event => event.target.select()}/>
        </label> : <p className="ds-prose">可将对话和附件名称导出为 Markdown 文件。</p>}
        <div className="sp-dialog-actions">
          <Button variant={conversationShare.link ? undefined : 'primary'} onClick={() => downloadConversation(conversationShare.transcript)}>导出 Markdown</Button>
          {conversationShare.link && <Button variant="primary" onClick={copyConversationLink}>复制链接</Button>}
        </div>
      </Modal>}
      {restrictedAgent && <Modal title={restrictedAgent.name} onClose={() => setRestrictedAgent(null)}>
        <p>{EXCLUSIVE_AGENT_REQUIREMENT}</p>
        <div className="sp-dialog-actions"><Button onClick={() => setRestrictedAgent(null)}>关闭</Button><Button variant="primary" onClick={() => navigate('/workspace/membership-plans')}>查看会员权益</Button></div>
      </Modal>}
      {toast ? <div className="toast" role="status">{toast}</div> : null}
    </BusinessFrame>
    </ComposerSources.Provider>
  );
}

