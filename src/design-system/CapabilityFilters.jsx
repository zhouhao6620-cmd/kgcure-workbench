import { useEffect, useMemo, useState } from 'react';
import { hasEvaluationCertification } from '../content/review-capabilities.js';

export const VERIFIED_SOURCE = 'verified';
const RECOMMENDED_SOURCE = 'recommended';
const SOURCES = [
  { value: RECOMMENDED_SOURCE, label: 'KGcure推荐' },
  { value: VERIFIED_SOURCE, label: '实测认证' },
];

function readFilters(storageKey) {
  if (!storageKey) return {};
  try { return JSON.parse(sessionStorage.getItem(storageKey)) ?? {}; }
  catch { return {}; }
}

export function useCapabilityFilters(items, storageKey) {
  const [initial] = useState(() => readFilters(storageKey));
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(initial.category || '全部');
  const [source, setSource] = useState(() =>
    [VERIFIED_SOURCE, '独立测评'].includes(initial.source) ? VERIFIED_SOURCE : RECOMMENDED_SOURCE);

  useEffect(() => {
    if (storageKey) sessionStorage.setItem(storageKey, JSON.stringify({ category, source }));
  }, [storageKey, category, source]);

  const list = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items.filter(item =>
      (category === '全部' || (item.group || item.category) === category)
      && `${item.name} ${item.description}`.toLowerCase().includes(term)
      && (source !== VERIFIED_SOURCE || hasEvaluationCertification(item)));
  }, [items, category, source, query]);

  function reset() {
    setQuery('');
    setCategory('全部');
    setSource(RECOMMENDED_SOURCE);
  }

  return { query, setQuery, category, setCategory, source, setSource, list, reset };
}
export function CapabilityFilters({ categories, category, onCategory, source, onSource, showSources = true, heading, count }) {
 const sources = showSources && <div className="sp-sort" role="group" aria-label="Skill 来源筛选">
  {SOURCES.map(({ value, label }) => <button type="button" key={value}
    aria-pressed={source === value} className={source === value ? 'is-active' : ''}
    onClick={() => onSource(value)}>{label}</button>)}
 </div>;
 return <>
  {heading && <div className="ds-hub-heading">{heading}{count}{sources}</div>}
  <div className="sp-filter-bar"><div className="sp-filter-chips" role="group" aria-label="能力分类">{categories.map(item => <button type="button" key={item} className={'sp-filter' + (category === item ? ' is-active' : '')} aria-pressed={category === item} onClick={() => onCategory(item)}>{item}</button>)}</div>{!heading && sources}</div>
 </>;
}
