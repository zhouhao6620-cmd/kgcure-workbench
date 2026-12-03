export const capabilityDemoTitle = '案例演示';
export const capabilityDemoPrefix = '/workspace/chats/demo-';
export const capabilityDemoPath = id => capabilityDemoPrefix + id;
export const defaultCaseDemoId = 'demo-sci-paper-evidence-review';

export const researchConversationDemos = [
  {
    id: 'agent-flow-demo', title: 'Agent全流程演示', ability: '35a3e188211447888f499c11d0b90345', readOnly: true,
    values: ['宫颈癌肝转移预后', '围绕接受初始治疗的患者，梳理随访期间肝转移相关的研究问题。',
      '以公开数据和既有文献为候选资料，核对样本与随访字段。', '比较预后相关因素分析与风险预测的可行性。',
      '优先确认变量、结局和缺失情况，再决定分析方法。'],
  },
  {
    id: 'skill-flow-demo', title: 'Skill全流程演示', ability: 'sci-paper-evidence-review', readOnly: true,
    values: ['核对一篇示例论文的主要结局、报告口径和原文位置。', '示例论文（演示材料）'],
    attachment: '论文正文（演示材料）.pdf',
  },
];

export const capabilityDemos = {
  'sci-paper-evidence-review': {
    request: '请精读这篇免疫治疗临床研究，重点核对疗效和安全性结果，标明每条证据在原文中的位置。',
    understanding: '先确认研究人群和主要结局，再结合正文、图表与补充材料逐条核验。',
    configuration: [
      ['研究材料', '论文正文、主要结果图表和补充材料（示例）'],
      ['核验范围', '主要疗效结局、不良事件和适用人群'],
      ['交付要求', '精读摘要与原文核验清单'],
    ],
    steps: [
      ['定位研究方法', '在方法部分定位纳入标准、比较组和预先定义的主要结局。'],
      ['交叉核对结果', '将摘要结论关联正文、结果表和安全性附表，记录需复核的口径。'],
      ['整理核验清单', '按结论、原文位置与适用范围整理条目，保留待核验项。'],
    ],
    result: '精读摘要与核验清单已整理。清单分开列出疗效和安全性，方便逐项回到正文与图表核对。',
    file: '论文精读与证据核验清单',
  },
  'research-topic-feasibility': {
    request: '我想用公开数据库研究肿瘤患者的预后。请比较可以做的方向，说明需要哪些数据，并整理一版研究方案。',
    understanding: '先把研究范围收敛到可检查的数据字段和结局，再比较候选方向的可行性。',
    configuration: [
      ['研究方向', '肿瘤患者预后'],
      ['数据条件', '以可获取的公开数据库为候选，待核对字段与随访信息'],
      ['交付要求', '选题可行性报告与研究方案框架'],
    ],
    steps: [
      ['确认研究方向', '明确目标人群、预后结局和观察时间。'],
      ['调研文献与证据', '梳理待检索主题，记录已有研究需要核对的问题。'],
      ['比较候选选题', '对比预后相关因素分析与风险预测模型对数据的要求。'],
      ['评估可行性', '将样本量、结局事件、缺失情况与外部验证条件标为待核对项。'],
      ['整理方案与报告', '汇总比较结果与待核对条件，列出研究设计和分析计划框架。'],
    ],
    result: '可行性报告和方案框架已整理。先核对随访、结局和关键变量，再决定是否进入选题与分析设计。',
    file: '选题可行性报告与研究方案框架',
  },
};
