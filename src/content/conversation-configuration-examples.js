const searchStart = '从文献检索开始';
const recordsStart = '从已有题录开始';
const evidenceBasedSynthesis = '根据证据判断';
const narrativeSynthesis = '叙述性综合';
const reviewQuestion = '在重度嗜酸性粒细胞性哮喘人群中，各类生物制剂对急性发作、肺功能及安全性的比较证据是什么？';
const materialsLabel = '上传文件或背景资料';
const reviewDeliverableFiles = {
  文献筛选表: '文献筛选表（演示）.md',
  证据提取表: '证据提取表（演示）.md',
  综述报告: '综述报告（演示）.docx',
};
const reviewDeliverables = Object.keys(reviewDeliverableFiles);

export const configurationExamples = {
  '1043': {
    name: '文献和论文精读',
    description: '上传要精读的论文或附录，并写下想重点核对的问题。',
    prompt: '我想精读几篇关于重度嗜酸性粒细胞性哮喘生物制剂的论文，梳理研究方法和主要结果，看看结果能否支持作者的结论。',
    fields: [
      {
        key: 'materials', type: 'files', label: materialsLabel, required: true,
        accept: '.pdf', extensions: ['pdf'],
        help: '可上传多篇论文 PDF，也可一并上传附录。',
      },
      {
        key: 'focus', type: 'text', label: '精读要求', optional: true,
        placeholder: '例如，重点看研究方法，以及结果是否支持作者的结论',
      },
    ],
    defaults: { focus: '' },
    thinking: [
      ['确认精读目标', '梳理研究方法和主要结果，核对作者结论对应的证据。'],
      ['确认所需材料', '请提供论文 PDF。关键方法或结果如果在附录里，可以随正文一起提供。'],
      ['确认阅读重点', '可以指定想优先核对的问题。留空时，按研究问题、方法、结果和局限组织笔记。'],
    ],
  },
  '1142': {
    name: '系统综述',
    description: '核对综述问题、任务起点和所需交付，已有题录或全文可一并上传。',
    prompt: `我想做一项系统综述。${reviewQuestion}`,
    fields: [
      {
        key: 'question', type: 'text', label: '系统综述问题', required: true,
        placeholder: '写明研究对象、要比较的干预和关注的结局',
      },
      { key: 'start', type: 'select', label: '从哪一步开始', options: [searchStart, recordsStart] },
      {
        key: 'synthesis', type: 'select', label: '证据综合方式', optional: true,
        options: [evidenceBasedSynthesis, narrativeSynthesis],
      },
      {
        key: 'materials', type: 'files', label: materialsLabel, optional: true,
        accept: '.xlsx,.csv,.pdf', extensions: ['xlsx', 'csv', 'pdf'],
        help: '可一次上传多份材料，支持 XLSX、CSV 格式的题录表和 PDF 格式的论文全文。',
        requiredWhen: { key: 'start', value: recordsStart },
        requiredExtensions: ['xlsx', 'csv'],
        requiredHelp: '请至少上传一份 XLSX 或 CSV 题录表，可一并上传论文 PDF。',
      },
      {
        key: 'deliverables', type: 'checkboxes', label: '交付内容', required: true, options: reviewDeliverables,
        icons: { 文献筛选表: 'table', 证据提取表: 'table', 综述报告: 'document' },
      },
    ],
    defaults: {
      question: reviewQuestion,
      start: searchStart,
      synthesis: evidenceBasedSynthesis,
      deliverables: [...reviewDeliverables],
    },
    thinking: [
      ['确认研究问题', '这次综述关注重度嗜酸性粒细胞性哮喘人群中不同生物制剂的比较证据。'],
      ['确认资料起点', '可以从文献检索开始。手头已有题录时，可以提供 .xlsx 或 .csv 题录表，从筛选准备开始。'],
      ['确认交付内容', '根据综述问题确定提取范围，再勾选需要的文献筛选表、证据提取表和综述报告。'],
    ],
  },
};

function paperReadingWork({ focus = '' } = {}) {
  const readingFocus = focus.trim();
  const steps = [
    { label: '确认精读范围', summary: '根据提交的精读配置安排笔记，预留正文和附录的核对位置。' },
    {
      label: '整理精读提纲',
      summary: readingFocus
        ? `围绕「${readingFocus}」安排方法与结果的记录重点。`
        : '按研究问题、研究设计、主要结果和局限整理精读提纲。',
    },
    { label: '整理原文核查项', summary: '为关键数值、图表和作者结论预留原文出处。' },
  ];
  return {
    steps,
    delay: 1400,
    checkpoints: [
      {
        after: 1,
        title: '精读范围已确认',
        summary: '已按本轮配置明确精读重点。',
        next: '把研究方法、结果和原文核查项列入笔记。',
      },
      {
        after: steps.length,
        title: '精读示例已整理',
        summary: '精读笔记和核查清单已列出待填写的内容。',
        next: '对照论文正文和附录补充页码、数值和结论依据。',
      },
    ],
    result: '本地演示整理了精读笔记和核查清单，可用来逐项记录论文的方法、结果和原文依据。',
    points: [
      '笔记预留研究问题、设计、主要结果和局限的记录位置。',
      '清单列出需要回到原文核对的页码、图表位置和指标口径。',
    ],
    files: ['精读笔记（演示）.docx', '核查清单（演示）.md'],
  };
}

function systematicReviewWork(values) {
  const { question, start, synthesis, deliverables } = { ...configurationExamples['1142'].defaults, ...values };
  const startingStep = start === recordsStart
    ? {
        label: '准备已有题录',
        kind: 'folder',
        summary: '列出题名、摘要、年份和唯一标识等字段，供整理题录与去重时核对。',
        check: '把来源和版本写入题录表，便于回查同一研究的重复记录。',
      }
    : {
        label: '规划文献检索',
        kind: 'search',
        summary: '列出数据库、关键词、检索式和检索日期等需记录的信息。',
        check: '将人群和研究主题分组，预留需按各数据库调整的同义词和字段。',
      };
  const steps = [
    {
      label: '界定综述范围',
      summary: `围绕「${question}」明确人群、干预、比较条件和纳入范围。`,
      check: '把核心结局和可接受的研究设计列为筛选时需要核对的条件。',
    },
    startingStep,
    {
      label: '规划筛选与提取',
      kind: 'folder',
      summary: '列出初筛、复筛和排除理由的记录项，并按综述问题中的结局设置数据提取字段。',
      check: '为每条提取记录预留出处和页码，保留需要复核的数据项。',
    },
    {
      label: '规划证据综合',
      kind: 'check',
      summary: synthesis === narrativeSynthesis
        ? '列出偏倚风险核对项，并按人群、干预和结局分组，以文字归纳研究结果的一致性和差异。'
        : '列出偏倚风险核对项，并按人群、对照和结局定义的可比性规划综合方式。',
      check: '先检查结局定义、测量时点和研究设计是否可比，再选择呈现方式。',
    },
    {
      label: '整理所选交付',
      kind: 'file',
      summary: '按勾选的项目整理示例文件，保留待补的数据和出处。',
      check: '核对交付名称和记录字段，让使用者能沿着筛选、提取和综合的顺序填写。',
    },
  ].map(({ label, kind, summary, check }) => ({
    label,
    summary,
    events: kind
      ? [[kind, label, summary], ['note', '记录核对项', check]]
      : [['note', label, [summary, check]]],
  }));
  return {
    steps,
    delay: 2100,
    checkpoints: [
      {
        after: 1,
        title: '综述范围已界定',
        summary: '已根据确认的问题整理目标人群、纳入范围和主要结局。',
        next: '按照选定起点准备检索记录或题录字段。',
      },
      {
        after: 2,
        title: '文献检索与题录准备已规划',
        summary: `本轮演示按「${start}」整理了检索和题录记录项。`,
        next: '对照纳入标准，准备题录筛选与结局提取。',
      },
      {
        after: 3,
        title: '筛选与提取规则已整理',
        summary: '已列出初筛、复筛、排除理由和结局提取所需的字段。',
        next: '检查纳入研究的风险偏倚和结局口径。',
      },
      {
        after: 4,
        title: '证据综合方案已整理',
        summary: `已依据「${synthesis}」整理证据分组和可比性核对要求。`,
        next: '将处理规则和待核对项写入所选交付。',
      },
      {
        after: steps.length,
        title: '综述示例已整理',
        summary: '已按勾选项目准备本地交付示例。',
        next: '补全筛选判断和提取数据后，再评估证据能否综合。',
      },
    ],
    result: '本轮本地演示展示了系统综述的处理流程，所选交付物可用作正式研究的记录模板。',
    points: [
      '筛选时保留每条题录的判断和排除理由，方便复核。',
      '提取时记录结局定义、测量时间和原文位置，便于比较不同研究。',
    ],
    files: reviewDeliverables.filter(name => deliverables.includes(name)).map(name => reviewDeliverableFiles[name]),
  };
}

export function configurationExampleWork(item, config) {
  const values = config?.values;
  switch (String(item.id)) {
    case '1043':
      return paperReadingWork(values);
    case '1142':
      return systematicReviewWork(values);
    default:
      return undefined;
  }
}
