import theme from './humanities.css?raw';

const peers = [
  ['传播学硕士生','传播学 · 平台文化研究','对照两篇行程相同的旅行笔记，确定开题的研究问题。'],
  ['文学博士生','文学 · 叙事研究','把三篇小说的叙事细节串到“返乡者如何感到陌生”这个问题下。'],
  ['历史学教师','历史学 · 地方史研究','梳理地方志与私人日记对同一事件的不同记述。'],
  ['社会学研究者','社会学 · 劳动研究','把骑手的上线时间、接单选择和配送节奏分开，比较不同论文的判断。'],
];

// Preserve the existing Agent shell, case slot, card geometry and replay controls.
export function renderHumanities(page, item) {
  const one = selector => page.querySelector(selector);
  const each = (selector, callback) => page.querySelectorAll(selector).forEach(callback);
  const el = (tag, text, className) => {
    const node = page.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const icon = name => {
    const svg = page.createElementNS('http://www.w3.org/2000/svg','svg');
    const use = page.createElementNS(svg.namespaceURI,'use');
    use.setAttribute('href','#i-' + name);
    svg.setAttribute('class','ic');
    svg.setAttribute('aria-hidden','true');
    svg.append(use);
    return svg;
  };
  page.head.append(el('style',theme));
  page.title = item.name + ' · 数愈科研';
  one('.hero h1').textContent = item.name;
  one('.hero-lead').textContent = item.description;
  one('.hero-byline').lastElementChild.remove();
  each('.task-start',button=>{
    button.setAttribute('aria-label','使用 Agent 开始任务');
    button.querySelector('span').textContent='使用 Agent 开始任务';
  });
  each('.hero-capability', (row,i) => {
    row.querySelector('span').textContent = item.coreAbilities[i][1];
    row.querySelector('use').setAttribute('href','#i-'+['target','book-open','layers','file-check'][i]);
  });
  const shortcut=el('a',null,'ha-shortcut');
  shortcut.href='#agent-outputs';
  shortcut.append(el('strong','从一句研究想法开始'),el('span','查看开题案例的4份成果预览'),icon('arrow-right'));
  one('.hero-kpis').replaceWith(shortcut);

  const intro=one('#agent-abilities .core-intro');
  intro.textContent=item.overview.join('');
  const points=one('.core-points'), point=points.firstElementChild;
  points.replaceChildren(...item.highlights.map(([title,copy],i)=>{
    const row=point.cloneNode(true);
    row.querySelector('use').setAttribute('href','#i-'+['target','book-open','network','library','file-check'][i]);
    row.querySelector('strong').textContent=title;
    row.querySelector('p').textContent=copy;
    return row;
  }));
  const grid=one('.ability-grid');
  grid.setAttribute('aria-label','六大核心能力');
  grid.replaceChildren(...item.abilities.map(([title,copy],i)=>{
    const card=el('article',null,'ability-card');
    const h3=el('h3');
    const badge=el('span',null,'ability-icon');
    badge.append(icon(['target','book-open','network','layers','file-stack','file-check'][i]));
    h3.append(badge,title);
    card.append(h3,el('p',copy));
    return card;
  }));

  function section(id,title) {
    const node=one('#agent-'+id);
    node.querySelector('h2').textContent=title;
    one('.anchor-nav a[href="#agent-'+id+'"]').textContent=title;
    return node;
  }
  function table(headers,rows,icons,stages=false) {
    const frame=el('div',null,'audience-frame');
    const grid=el('table',null,stages?'audience-table stage-table':'audience-table');
    const cols=el('colgroup');
    grid.append(cols);
    for(const name of stages?['stage-name','stage-method','']:['audience-person','']) cols.append(el('col',null,name));
    const head=grid.createTHead().insertRow();
    headers.forEach(label=>{
      const cell=el('th',label);
      cell.scope='col';
      head.append(cell);
    });
    const body=grid.createTBody();
    rows.forEach(([name,...cells],i)=>{
      const row=body.insertRow();
      const title=el('th');
      title.scope='row';
      const group=el('span');
      group.append(icon(icons[i]),name);
      title.append(group);
      row.append(title);
      cells.forEach((text,index)=>{
        const cell=row.insertCell();
        cell.dataset.label=headers[index+1];
        cell.textContent=text;
      });
    });
    grid.setAttribute('aria-label',headers.join('、'));
    frame.append(grid);
    return frame;
  }
  section('cases','真实案例');
  const audience=section('audience','适用人群');
  const pains=el('ul');
  item.pains.forEach(text=>pains.append(el('li',text)));
  const lead=el('div',null,'audience-intro');
  lead.append(el('p',item.readerIntro),pains);
  audience.replaceChildren(audience.firstElementChild,lead,
    table(['适用人群','典型使用场景'],item.readers,['graduation-cap','book-open','library','users-round']));

  const tips=section('compare','科研技巧');
  const link=one('.anchor-nav a[href="#agent-compare"]');
  tips.id='agent-tips';
  link.setAttribute('href','#agent-tips');
  audience.after(tips);
  one('.anchor-nav a[href="#agent-audience"]').after(link);
  tips.replaceChildren(tips.firstElementChild,el('p',item.tipsIntro,'tips-intro'),
    table(['科研阶段','使用技巧','核心收益'],item.tips,
      ['target','book-open','network','layers','file-stack','file-check'],true));

  // Bind the humanities content to the existing nodes without changing the architecture layout.
  const board=one('[data-arch-demo]');
  board.dataset.stageLabels=item.stages.map(([,name])=>name).join(' ');
  board.dataset.deliveryPreview='true';
  board.dataset.skills='定位研究对象 收窄研究范围 拟定开题提纲 文献对读 摘录分类 反例核查 章节论证 引文细读 段落改写 论证逻辑 引文规范';
  board.dataset.tools='文献笔记 文本摘录 笔记对读 反例标注 文本检查规则 提纲生成 材料表 章节编排 补证清单';
  one('.arch-step-example').textContent='“反打卡”攻略为什么还指定拍照台阶？';
  one('.arch-step--input p').textContent='先问清你关心的是作者如何写攻略，还是游客实际上怎么走。';
  one('.arch-step--core p').textContent='核对笔记和行为数据，确定现有材料能回答的问题。';
  one('.arch-step--router p').textContent='结合文本细读与跨篇比较，先对照原句，再考虑理论视角。';
  const skillGroups=[
    ['target','选题与开题','定位研究对象','收窄研究范围','拟定开题提纲'],
    ['book-open','文献与理论','五层文献拆解','文献对读','理论框架选择'],
    ['layers','材料与论证','摘录分类','反例核查','章节论证'],
    ['file-stack','学术写作','引文细读','段落改写','摘要翻译'],
    ['file-check','论文诊断','论证逻辑','引文规范','术语一致性'],
  ];
  const toolGroups=[
    ['book-open','阅读与摘录','PDF 原文','文献笔记','页码定位','引文索引'],
    ['file-stack','研究材料','文本摘录','田野记录','笔记对读','反例标注'],
    ['library','方法与规范','理论框架库','多语术语表','文本检查规则','引用规范'],
    ['file-check','文档与交付','提纲生成','材料表','章节编排','补证清单'],
  ];
  function bindGroups(selector,groups,key) {
    each(selector,(card,i)=>{
      const [glyph,name,...labels]=groups[i];
      card.querySelector('h4').lastChild.textContent=name;
      card.querySelector('h4 use').setAttribute('href','#i-'+glyph);
      card.querySelectorAll('[data-arch-'+key+']').forEach((entry,k)=>{
        entry.setAttribute('data-arch-'+key,labels[k]);
        entry.title=entry.textContent=labels[k];
      });
    });
  }
  bindGroups('.arch-capability',skillGroups,'skill');
  bindGroups('.arch-tool',toolGroups,'tool');
  one('.arch-tools').setAttribute('aria-label','人文社科研究材料与工具');
  one('.arch-return span').textContent='研究问题 · 材料对读 · 章节安排';
  const pack=one('.arch-delivery');
  pack.id='agent-outputs';
  pack.querySelector('strong').textContent='开题讨论资料 · 传播学硕士论文';
  pack.querySelector('[data-arch-delivery-status]').textContent='4份文件预览';
  each('.arch-deliverables li',(file,i)=>{
    const [glyph,name,heading,detail]=item.documents[i];
    file.querySelector('.arch-output-file-copy strong').textContent=name;
    file.querySelector('.arch-output-file-copy small').textContent=heading+'　'+detail;
    file.querySelector('.sp-delivery-file-icon').replaceWith(icon(glyph));
  });

  const inputs=section('inputs','准备与交付');
  function materials(label,rows,final=false) {
    const group=el('div',null,final?'materials-group materials-group--final':'materials-group');
    const heading=el('div',null,final?'materials-heading outputs':'materials-heading');
    heading.append(icon(final?'file-output':'file-input'),el('h3',label));
    heading.append(final?el('span','按研究任务生成','materials-count'):el('p','从你正在做的那一步开始，只需提供对应的材料。','materials-note'));
    const files=el('div',null,'materials-files');
    rows.forEach(([glyph,name,copy])=>{
      const card=el('article',null,'sp-source-delivery-card');
      const main=el('div',null,'sp-delivery-main');
      const badge=el('span',null,'material-icon');
      badge.append(icon(glyph));
      const text=el('span',null,'sp-delivery-info');
      text.append(el('strong',name),el('small',copy));
      main.append(badge,text);
      card.append(main);
      files.append(card);
    });
    group.append(heading,files);
    return group;
  }
  inputs.replaceChildren(inputs.firstElementChild,materials('需要准备',item.inputs),materials('预期交付',item.outcomes,true));

  each('.peer-slide',(slide,i)=>{
    const [role,org,task]=peers[i];
    slide.querySelector('.peer-type').textContent='院校认证';
    slide.querySelector('.peer-role').textContent=role;
    const context=slide.querySelector('.peer-org');
    context.title=context.textContent=org;
    slide.querySelector('.capability-link span').textContent='人文社科全流程科研';
    const copy=slide.querySelector('.peer-task p');
    copy.title=copy.textContent=task;
  });
}
