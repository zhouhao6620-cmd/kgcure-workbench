import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { AgentGlyph, EmptyState, IconButton, SearchEmptyIllustration, SkillGlyph } from '../design-preview/components.jsx';
import { capabilityPath, hasPreviewDetail } from '../content/catalog.js';
import { capabilitySearchPath, searchCapabilities } from '../content/capability-search.js';
import { useRouter } from '../router.jsx';
import { CapabilityGrid, useCapabilityGrid } from './CapabilityGrid.jsx';
import { Pagination } from './Pagination.jsx';
import './catalog.css';

const types = [
  { kind: 'skill', label: '科研 Skill', Glyph: SkillGlyph },
  { kind: 'agent', label: '科研 Agent', Glyph: AgentGlyph },
];

export function CapabilitySearch({ onNavigate, onToast }) {
  const router = useRouter();
  const kind = router.get('kind') === 'agent' ? 'agent' : 'skill';
  const keyword = router.get('q') ?? '';
  const [draft, setDraft] = useState(keyword);
  const [page, setPage] = useState(1);
  const input = useRef(null);
  const results = useRef(null);
  const jumpToResults = useRef(false);
  const { grid, pageSize } = useCapabilityGrid(kind);
  const matches = searchCapabilities(kind, keyword);
  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const current = Math.min(page, pageCount);
  const visible = matches.slice((current - 1) * pageSize, current * pageSize);

  useEffect(() => {
    setDraft(keyword);
    setPage(1);
  }, [kind, keyword]);

  useLayoutEffect(() => {
    if (!jumpToResults.current) return;
    jumpToResults.current = false;
    results.current.focus({ preventScroll: true });
    results.current.scrollIntoView({ block: 'start' });
  }, [current]);

  function search(nextKind, term) {
    const query = term.trim();
    setDraft(query);
    setPage(1);
    onNavigate(capabilitySearchPath(nextKind, query), { replace: true, state: window.history.state });
  }

  function clear() {
    search(kind, '');
    input.current.focus();
  }

  function open(item) {
    const query = new URLSearchParams({ from: 'capability-search' });
    if (keyword) query.set('q', keyword);
    onNavigate(`${capabilityPath(item)}?${query}`, { state: { capabilitySearchResult: true } });
  }

  return <div className="sp-sheet ds-capability-store ds-capability-search-page">
    <div className="sp-gallery-section">
      <header className="sp-section-heading ds-store-heading">
        <div><h1>筛选结果</h1><p>结合你的科研任务，精准匹配对应的科研能力</p></div>
        <form className="sp-search-field sp-capability-query ds-store-search ds-capability-search-form" role="search"
          onSubmit={event => { event.preventDefault(); search(kind, draft); }}>
          <IconButton type="submit" label="搜索"><Search size={17} aria-hidden="true"/></IconButton>
          <input ref={input} autoFocus={!keyword} aria-label="搜索科研能力" placeholder="搜索名称、科研方法或任务"
            value={draft} onChange={event => setDraft(event.target.value)}/>
          {draft && <IconButton label="清空搜索" onClick={clear}><X size={15} aria-hidden="true"/></IconButton>}
        </form>
      </header>
      <section className="ds-capability-search-results" aria-label="搜索结果" ref={results} tabIndex={-1}>
        <div className="ds-capability-search-tools">
          <div className="ds-capability-search-types" role="group" aria-label="能力类型">
            {types.map(({ kind: option, label, Glyph }) => <button key={option} type="button" aria-pressed={option === kind}
              onClick={() => { if (option !== kind) search(option, draft); }}>
              <Glyph size={16} aria-hidden="true"/>{label}
            </button>)}
          </div>
          <p className="ds-capability-search-count" role="status">为你找到 <strong>{matches.length}</strong> 条结果</p>
        </div>
        <CapabilityGrid grid={grid} kind={kind} items={visible} canOpen={hasPreviewDetail} onOpen={open}
          onUnavailable={() => onToast('暂无接入')}/>
        {!matches.length && <EmptyState icon={SearchEmptyIllustration}
          description="试试其他关键词，或切换能力类型。" onReset={clear}>没有找到相关科研能力</EmptyState>}
        <Pagination page={current} total={pageCount} label="搜索结果分页"
          onChange={next => { if (next !== current) { jumpToResults.current = true; setPage(next); } }}/>
      </section>
    </div>
  </div>;
}
