// Reuse the Li Mu template. The editorial copy has more highlights and tasks.
export function renderDucktor(page, item) {
  const find = selector => page.querySelector(selector);
  const set = (selector, text) => { find(selector).textContent = text; };
  const element = (tag, text) => Object.assign(page.createElement(tag), { textContent: text });
  function populate(selector, data, render) {
    const nodes = [...page.querySelectorAll(selector)];
    const template = nodes.at(-1);
    while (nodes.length < data.length) {
      const copy = template.cloneNode(true);
      template.parentNode.append(copy);
      nodes.push(copy);
    }
    nodes.forEach((node, i) => {
      if (i < data.length) render(node, data[i], i);
      else node.remove();
    });
  }
  const summary = element('p', '');
  summary.className = 'duck-overview';
  summary.append(element('strong', '能力速览'), '　' + item.overview);
  find('.hero-byline').after(summary);
  for (const [id, label] of [['cases', '典型应用案例'], ['evaluation', '多维能力评测']]) {
    set('#skill-' + id + ' h2', label);
    set('.anchor-nav a[href="#skill-' + id + '"]', label);
  }
  populate('#skill-abilities .core-intro', item.coreIntro, (p, copy) => { p.textContent = copy; });
  find('.repository').setAttribute('aria-label', 'Ducktor 插件目录节选');
  set('.arch-repo-root span', '科研指导插件');
  populate('.arch-tree li', [['skills/', '10 项科研技能'], ['rules/', '科研指导规则'], ['cards/', '23 张经验卡']], (li, [file, note]) => {
    li.title = file;
    li.querySelector('.arch-file-name').textContent = file;
    li.querySelector('.arch-file-note').textContent = note;
  });
  populate('.core-points li', item.highlights, (row, [title, copy], i) => {
    row.querySelector('strong').textContent = title;
    row.querySelector('p').textContent = copy;
    if (i === 4) row.querySelector('use').setAttribute('href', '#i-graduation-cap');
  });
  populate('.ability-card', item.abilities, (row, [title, copy]) => {
    row.querySelector('h3').lastChild.textContent = title;
    row.querySelector('p').textContent = copy;
  });

  find('.audience-intro p').replaceChildren(element('strong', item.audienceLead));
  find('.audience-intro p').after(element('p', item.audienceIntro));
  find('.audience-intro ul').setAttribute('aria-label', '研究中的常见问题');
  populate('.audience-intro li', item.questions, (li, text) => { li.textContent = text; });
  const table = (id, rows, icons) => populate(id + ' tbody tr', rows, (row, [label, ...cells], index) => {
    row.querySelector('th span').lastChild.textContent = label;
    row.querySelector('use').setAttribute('href', '#i-' + icons[index]);
    row.querySelectorAll('td').forEach((cell, i) => {
      const body = cell.querySelector('div');
      if (body) body.replaceChildren(element('span', cells[i]));
      else cell.textContent = cells[i];
    });
  });
  table('#skill-audience', item.audience, ['book-open', 'graduation-cap', 'network', 'brain-circuit']);
  set('.tips-intro', item.tipsIntro);
  table('#skill-tips', item.tips, ['target', 'flask-conical', 'file-search', 'book-marked']);
  const tip = element('p', item.tipsEnd);
  tip.className = 'tips-intro duck-tip';
  find('#skill-tips').append(tip);

  // The shared script uses the same five illustrative scores for the panel and radar.
  populate('.mini-metric', item.dimensions, (row, [label], i) => {
    row.querySelector('.mini-labels span').textContent = label;
    if (!find('#skill-evaluation')) return;
    const [value, prompt] = item.previewScores[i];
    row.querySelector('strong').textContent = value.toFixed(1);
    row.dataset.prompt = String(prompt);
  });
  if (find('#skill-evaluation')) {
    set('.rating-large strong', item.score.toFixed(1));
    find('.rating-stars').setAttribute('aria-label', item.score + ' 星，页面设计模拟评分');
    find('.stars-filled').style.width = item.score * 20 + '%';
    populate('.ev7-case', item.dimensions, (card, [title, copy], i) => {
      card.querySelector('.ev7-case-badge').textContent = '维度 ' + (i + 1);
      card.querySelector('h3').textContent = title;
      card.querySelector('p').textContent = copy;
      if (i === 4) card.querySelector('use').setAttribute('href', '#i-book-marked');
    });
    set('.evaluation-summary p', item.evaluation);
  }
  find('.materials-note').remove();
  find('.materials-count').remove();
  ['.materials-group:not(.materials-group--final)', '.materials-group--final'].forEach((selector, index) => {
    populate('#skill-inputs ' + selector + ' .sp-source-delivery-card', item.tasks, (card, task, i) => {
      card.querySelector('strong').textContent = task[0];
      card.querySelector('small').textContent = task[index + 1];
      card.querySelector('use').setAttribute('href', '#i-' + ['target','file-search','list-checks','book-marked'][i]);
    });
  });
  populate('.peer-task p', item.audience, (node, [, text]) => {
    node.textContent = text;
    node.title = text;
  });

  const style = page.createElement('style');
  style.textContent = `
    .duck-overview { text-wrap:balance; margin:12px 0 0; font-size:14px; line-height:24px; color:var(--ds-secondary); }
    .duck-overview strong { color:var(--ds-ink); font-weight:600; }
    .core-points { grid-template-rows:auto; }
    .core-points strong { min-width:10em; }
    .audience-intro p+p { margin-top:8px; }
    .duck-tip { margin:14px 0 0; }
    .ev7-case p { text-wrap:pretty; }
    .ev7-case:last-child { grid-column:1/-1; --ev7-case-color:#0699ac; --ev7-badge-color:#087d89; }
    .ds-task-case-title { -webkit-line-clamp:unset; }
    @container detail (min-width:721px) {
      #skill-inputs .materials-files { grid-template-columns:repeat(4,minmax(0,1fr)); }
    }
    @container detail (min-width:470px) and (max-width:900px) {
      #skill-inputs .materials-files { grid-template-columns:repeat(2,minmax(0,1fr)); }
    }
  `;
  page.head.append(style);
  // Recheck the sticky controls after first layout on route changes.
  find('script[data-review-controls]').textContent += '\nrequestAnimationFrame(() => window.dispatchEvent(new Event("resize")));';
}
