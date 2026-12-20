import { assessmentDimensions } from '../content/skill-assessment-examples.js';
import { capabilityTags } from '../content/capability-search.js';
import { humanitiesAgent } from '../content/humanities-agent.js';
import { renderDucktor } from './review-pages/ducktor.js';
import { renderHumanities } from './review-pages/humanities.js';

export function capabilityDetailDocument(html, item, canLaunch) {
  const page = new DOMParser().parseFromString(html, 'text/html');
  const el = (tag, className, text) => {
    const element = page.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  };
  const find = selector => page.querySelector(selector);
  const isSkill = item.kind === 'skill';
  const navigation = find('.anchor-nav');
  const main = find('.detail-main');
  const kicker = find('.hero-kicker');
  const tags = find('.hero-tags');
  const exclusive = kicker.querySelector('.detail-exclusive');
  if (isSkill || !item.reviewCases) {
    page.title = item.name + ' · 数愈科研';
    find('.hero h1').textContent = item.name;
    find('.hero-lead').textContent = item.description;
  }
  tags.replaceChildren(...capabilityTags(item).map(tag => {
    const button = el('button', 'category-badge', tag);
    button.type = 'button';
    return button;
  }));
  if (item.reviewCases || item.exclusive) tags.prepend(exclusive);
  else exclusive.remove();

  if (isSkill) {
    const badge = kicker.querySelector('.kind-badge');
    if (item.alias) {
      badge.className = 'detail-alias';
      badge.replaceChildren(badge.querySelector('svg'), el('span', '', item.alias));
    } else {
      kicker.remove();
    }
  }

  const sourceName = item.source?.name ?? '数愈收录';
  const sourceHref = item.source?.url;
  const source = el(sourceHref ? 'a' : 'span', sourceHref ? 'hero-source-link' : '', item.source?.label ?? `来自${sourceName}`);
  if (sourceHref) {
    source.href = sourceHref;
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    source.title = `在新标签页打开${sourceName}`;
    source.insertAdjacentHTML('beforeend', '<svg class="ic" aria-hidden="true"><use href="#i-arrow-up-right"></use></svg>');
  }
  const updated = el('span', '', '更新于 ');
  if (item.updated) {
    const date = el('time', '', item.updated);
    date.dateTime = item.updated;
    updated.append(date);
  } else updated.textContent = item.version || '更新于 —';
  find('.hero-byline').replaceChildren(el('span', '', item.author || '—'), source, updated);

  if (item.reviewCases) {
    if (item.id === 'ducktor') renderDucktor(page, item);
    if (item.id === humanitiesAgent.id) renderHumanities(page, item);
    if (isSkill) {
      const files = find('#skill-abilities .repository');
      files.querySelector('.arch-repo-root strong').textContent = item.alias + '/';
      page.querySelectorAll('.peer-task .capability-link span').forEach(link => {
        link.textContent = item.name;
      });
    }
    const caseLink = navigation.querySelector(`a[href="#${item.kind}-cases"]`);
    const cases = find(`#${item.kind}-cases`);
    cases.classList.replace('cases-section', 'content-section');
    navigation.firstElementChild.after(caseLink);
    main.firstElementChild.after(cases);
    main.querySelectorAll('.section-no').forEach((number, index) => {
      number.textContent = String(index + 1).padStart(2, '0');
    });
    return '<!doctype html>\n' + page.documentElement.outerHTML;
  }

  const script = find('script[data-review-controls]');
  page.querySelectorAll('script').forEach(element => { if (element !== script) element.remove(); });

  find('.demo-link')?.remove();
  if (!canLaunch) {
    page.querySelectorAll('.task-start span').forEach(label => { label.textContent = '查看会员权益'; });
  }

  const aside = find('.hero-aside');
  const assessment = item.assessment;
  if (isSkill) {
    const badge = aside.querySelector('.evaluation-certification');
    const title = el('h2', 'hero-panel-title', assessment ? '模拟评测' : '评测信息');
    const copy = el('p', 'core-intro', assessment ? assessment.summary : '');
    if (assessment) {
      const rating = aside.querySelector('.rating-large');
      rating.querySelector('strong').textContent = assessment.score.toFixed(1);
      aside.classList.remove('hero-rating-unmeasured');
      aside.replaceChildren(title, rating, copy);
    } else {
      aside.replaceChildren(title, ...(badge ? [badge] : []));
    }
    aside.setAttribute('aria-label', title.textContent);
  } else {
    const steps = item.steps || [];
    const list = el('ol', 'catalog-detail-steps');
    list.append(...steps.map(step => el('li', '', step)));
    aside.replaceChildren(el('h2', 'hero-panel-title', `执行流程 · ${steps.length} 步`), list);
  }

  navigation.replaceChildren();
  main.replaceChildren();
  const follow = find('.follow-actions');
  follow.classList.add('catalog-detail-follow');
  find('.detail-page').append(follow);
  find('.right-rail')?.remove();
  find('.detail-grid').style.gridTemplateColumns = 'minmax(0, 1fr)';
  const paragraph = text => el('p', 'core-intro catalog-detail-copy', text);
  function section(id, title, content) {
    if (!content.length) return;
    const link = el('a', '', title);
    link.href = '#' + id;
    navigation.append(link);
    const body = el('section', 'content-section');
    body.id = id;
    const header = el('header', 'section-heading');
    const heading = el('div', 'section-heading-top');
    const number = el('span', 'section-no', String(main.childElementCount + 1).padStart(2, '0'));
    number.setAttribute('aria-hidden', 'true');
    heading.append(number, el('h2', '', title));
    header.append(heading);
    body.append(header, ...content);
    main.append(body);
  }

  const intro = item.intro?.replace(/^业务场景介绍\s*|概括：/g, '') || item.description;
  section('catalog-overview', '核心能力', [paragraph(intro)]);
  if (item.cases?.length) {
    section('catalog-cases', '真实案例', [page.createComment(' task-case-cards ')]);
  }
  if (!isSkill && item.flow) {
    section('catalog-workflow', '执行流程', [paragraph(item.flow.replace(/^关键流程\s*/, ''))]);
  }
  const preparation = (item.fields || []).map(field => {
    const row = el('div', 'catalog-detail-input');
    row.append(el('h3', '', field.label + (field.required ? ' · 必填' : '')), paragraph(field.description));
    return row;
  });
  if (item.materials) preparation.unshift(paragraph(item.materials));
  section('catalog-input', '准备材料', preparation);
  if (item.deliverables) {
    section('catalog-output', '预期交付', [paragraph(item.deliverables.replace(/^关键产出\s*/, ''))]);
  }
  if (assessment) {
    const metrics = el('dl', 'catalog-detail-metrics');
    assessmentDimensions.forEach((dimension, index) => {
      metrics.append(el('dt', '', dimension), el('dd', '', String(assessment.scores[index])));
    });
    section('catalog-assessment', '模拟评测', [metrics, paragraph(assessment.summary)]);
  }
  page.title = item.name;
  return '<!doctype html>\n' + page.documentElement.outerHTML;
}
