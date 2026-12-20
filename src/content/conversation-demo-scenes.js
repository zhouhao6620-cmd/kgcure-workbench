import { capabilityById } from './catalog.js';
import { evidenceQuery, evidenceWork } from './conversation-evidence-replay.js';
import { capabilityDemoTitle, capabilityDemos, defaultCaseDemoId } from './capability-demos.js';
import { configurationExamples } from './conversation-configuration-examples.js';

const topic = '神经发育障碍儿童家庭健康管理';
const directionPrompt = `我想做一篇关于${topic}的论文，有哪些方向值得考虑？`;

export const publicConversationScene = {
  id: 'agent', title: '对话态全流程演示', ability: '1142', prompt: directionPrompt,
};

export const conversationScenes = [
  { id: 'free', title: '自由对话演示', prompt: directionPrompt },
  { id: 'skill', title: 'Skill 过程演示', ability: '1043', prompt: configurationExamples['1043'].prompt },
  publicConversationScene,
];

export const conversationDemosPath = '/workspace/conversation-demos';
export const conversationSceneId = scene => `${scene.id}-conversation-demo`;
export const conversationDemoHistory = [
  { id: conversationSceneId(publicConversationScene), title: publicConversationScene.title, readOnly: true },
  { id: defaultCaseDemoId, title: capabilityDemoTitle, readOnly: true },
];

export const intentOptions = [
  {
    title: '综述／范围综述', description: '梳理家庭支持模式和证据，适合从现有文献起步',
    reviewQuestion: '神经发育障碍儿童的家庭健康管理有哪些支持模式？现有研究报告了哪些儿童及照护者结局？',
    result: '可以把问题收敛为「神经发育障碍儿童的家庭健康管理有哪些支持模式，现有研究如何评价这些模式？」',
    points: ['先按疾病、人群年龄与家庭支持形式设定范围。', '用一张表提取干预内容、参与者、结局和随访时点，再决定是否聚焦某一类干预。'],
  },
  {
    title: '横断面现况调查', description: '用问卷了解照护负担、服务利用和未满足需求',
    reviewQuestion: '已有横断面研究如何测量和报告神经发育障碍儿童家庭的照护负担、服务利用及未满足需求？',
    result: '可以从「照护者有哪些未满足的家庭健康管理需求」切入，先明确问卷对象与招募渠道。',
    points: ['区分照护负担、服务可及性和服务需求三个观察维度。', '先验证可用的招募方式及量表，再拟定调查范围。'],
  },
  {
    title: '干预研究或研究方案', description: '设计照护者培训或家庭支持方案，明确实施与评估条件',
    reviewQuestion: '针对神经发育障碍儿童家庭的照护者培训和家庭支持干预有哪些形式？研究如何评价实施可行性和主要结局？',
    result: '可以先把题目收敛到「照护者培训的可行性」，围绕一个年龄段、一种支持方式和一个主要结局组织方案。',
    points: ['先查现有干预的频次、时长和常用结局。', '同时盘点招募、随访与伦理审查条件，形成可行性研究框架。'],
  },
];

export const freeSteps = [
  { label: '明确研究范围', summary: '根据选定方向整理研究对象、资料条件和研究问题。' },
  { label: '整理可行路径', summary: '将研究问题拆成可先验证的步骤，匹配适用的科研能力。' },
];

export const freeCheckpoints = [
  { after: 1, title: '已对齐研究方向', summary: '已按你确认的方向整理研究对象、资料条件和预期交付。', next: '把范围落到可执行的第一步，再匹配适合的科研能力。' },
  { after: 2, title: '已整理可行路径', summary: '已将选定方向收敛为一条可推进的研究路径，并匹配了可以辅助完成的科研能力。', next: '查看下面的方案正文，再按手头材料决定是否使用推荐能力。' },
];

export function conversationDemoCapability(scene) {
  const item = capabilityById(scene.ability);
  const example = configurationExamples[scene.ability];
  return item && example ? { ...item, name: example.name } : item;
}

export const recommendedSkills = ['1042', 'f8ffecb1f0ce468da132f99fe5ba15e7', '1143'].map(capabilityById);
export const recommendedAgents = ['1046', '35a3e188211447888f499c11d0b90345'].map(capabilityById);

export const followUps = {
  free: [
    ['如果我没有自有数据，应该先从哪一步开始？', '先用现有文献确认研究范围。可以尝试整理十来篇代表性论文，记录研究人群、服务形式和结局，再判断哪个问题值得深入。'],
    ['怎样把研究问题缩小到一个可执行的范围？', '先选一个人群和一种家庭支持形式，再从现有研究中找一个可观察的结局。用这三个条件试筛一批摘要，看看范围是否合适。'],
    ['用什么表格记录初步找到的研究？', '建议先保留题名、年份、研究对象、支持方式、主要结局和来源链接六列。等明确研究设计后，再增加纳入判断和排除理由。'],
  ],
  skill: [
    ['如何把检索式改写成中文数据库版本？', '先给每个概念准备规范词和常见同义词。概念内部用 OR（任一命中），概念之间用 AND（同时命中），再按目标数据库调整字段。'],
    ['初筛文献时，应该保留哪些字段？', '建议记录题名、来源、年份、摘要、唯一标识以及初筛判断。逐项保留排除理由，方便复核和去重。'],
    ['怎样判断检索范围需要扩大还是缩小？', '先用几篇已知相关的文献做命中检查。漏掉代表性文章时补词，出现大量无关结果时先调整范围词和检索字段，再考虑限制时间。'],
  ],
  closeReading: [
    ['精读时先看论文的哪些部分？', '先核对研究问题和方法，再顺着主要结局查看正文、图表与附录。把作者的解释和原文报告的结果分开记录。'],
    ['怎样核对作者的结论？', '把结论逐句对应到正文或结果表，检查研究人群、随访时长和结局定义，标记缺少原文定位的内容。'],
  ],
  capability: [
    ['还可以补充哪些材料？', '先查看输入配置里的上传要求。补充材料时，可以标明来源、版本和希望优先处理的部分。'],
    ['怎样逐项核对交付内容？', '先对照已确认的输入和执行步骤，再在真实资料中逐项核实。可以把还需要检查的内容写成一份清单。'],
  ],
};

export const skillSteps = [
  { label: '核对检索主题', summary: '读取已确认的题目，将研究人群和家庭服务拆为独立概念。' },
  { label: '整理检索与初筛方案', summary: '为每组概念预留同义词和数据库字段，整理初筛记录表。' },
  { label: '生成示例文件', summary: '将本轮配置、检索框架与待核对项整理为可下载的示例文件。' },
];

const agentSteps = [
  { label: '界定综述范围', summary: '明确目标人群、家庭支持方式与观察结局。', tool: '研究问题整理', result: '已整理研究对象、服务形式及主要结局。' },
  { label: '安排文献检索', summary: '整理数据库、关键词、检索字段和时间范围的核对顺序。', tool: '文献智能检索', result: '已整理候选数据库、检索词分组与记录字段。' },
  { label: '规划筛选与提取', summary: '设定题录初筛与全文复筛规则，预留排除理由和资料提取字段。', tool: '多篇证据矩阵与研究空白', result: '已整理纳排标准和资料提取表结构。' },
  { label: '设计证据综合', summary: '按支持形式和结局类型分组，记录何时采用叙述性综合。', tool: '证据归纳', result: '已整理证据分组和综合方式的判断条件。' },
  { label: '生成方案与清单', summary: '汇总已确认的输入与阶段说明，生成方案框架和核对清单。', tool: '学术写作整理', result: '已整理方案框架和执行前检查项。' },
];

const innovationStages = [
  { summary: '盘点现有资料、研究团队与可用周期，确认可落地的研究边界。', tool: '研究问题整理', result: '已整理可用材料与研究约束。' },
  { summary: '按家庭支持方式和照护者结局，整理需要补充的研究文献。', tool: '文献智能检索', result: '已整理待补文献主题与检索入口。' },
  { summary: '将已有证据按对象、干预及随访周期排成矩阵，识别检索后需核实的缺口。', tool: '多篇证据矩阵与研究空白', result: '已整理待核实的研究空白。' },
  { summary: '按资料可得性和研究周期比较几种候选选题。', tool: '科研选题整理', result: '已整理候选方向及比较维度。' },
  { summary: '把优选方向展开为研究问题、所需材料和可行性核对项。', tool: '研究方案规划', result: '已整理优选方案和后续核对项。' },
];

const exampleValues = {
  '1042': [`${topic}相关家庭支持措施与照护者结局`],
  '1046': [`面向神经发育障碍儿童家庭的支持服务有哪些？已有研究如何报告照护者负担、服务可及性或家庭生活质量？`],
  '1143': ['儿童神经发育障碍，重点关注孤独症谱系障碍', '国内儿科与康复相关学会，以及国外公开指南发布机构'],
  'f8ffecb1f0ce468da132f99fe5ba15e7': [topic, '神经发育障碍儿童及家庭照护者', '家庭支持与照护者培训', '常规支持或无额外支持', '照护负担与服务可及性', '干预研究与观察性研究'],
  '35a3e188211447888f499c11d0b90345': [topic, '家庭照护需求与现有支持措施的覆盖情况', '可用公开研究文献，先评估材料基础', '聚焦照护者培训、服务可及性和家庭负担', '优先考虑资料可获取、初步可验证的问题'],
};

export function demoConfiguration(item, direction, caseReplay = false) {
  const values = Object.fromEntries(exampleValues[item.id].map((value, index) => [index, value]));
  if (caseReplay) values[0] = item.id === '1042' ? evidenceQuery : `在重度嗜酸性粒细胞性哮喘人群中，各类生物制剂对急性发作、肺功能及安全性的比较证据是什么？`;
  if (direction) values[0] += `\n本轮研究方向：${direction}`;
  return { values, attachments: [], language: '中文', mode: '深度' };
}

export function demoWork(item, caseReplay, contextual, request) {
  if (caseReplay) return evidenceWork[item.id];
  if (contextual) {
    if (item.examples) {
      const example = item.examples.find(entry => entry.request === request);
      if (item.kind === 'skill') {
        const notes = ['从材料中提取需要判断的主张。', '比较可能的解释，保留不确定性。', '列出需要研究者确认的问题。'];
        return {
          steps: item.steps.map((label, index) => ({ label, summary: notes[index] })),
          delay: 1600, checkpoints: [], files: [],
          result: '鸭博士科研指导演示 · ' + (example?.category ?? '项目讨论'),
          points: [example?.takeaway ?? '试着说出这项选择的依据。如果更换对照组，原来的理由还成立吗？', '本地演示未调用模型，也不会写入项目记录。'],
        };
      }
      const steps = example === item.examples[0]
        ? item.stages.map(([, label, summary]) => ({ label, summary }))
        : item.steps.map((label, i) => ({ label, summary: item.abilities[i][1] }));
      return { steps, delay: 1700, checkpoints: [], files: [],
        result: example?.delivery ?? '已按当前研究任务梳理论证思路和需要补充的材料。',
        points: example === item.examples[0]
          ? item.documents.map(([,name,part,detail]) => name + ' · ' + part + '　' + detail)
          : [example?.description ?? item.tipsIntro] };
    }
    const sample = capabilityDemos[item.id];
    const fallback = ['核对任务输入', '梳理处理步骤', '整理交付清单'];
    const steps = sample ? sample.steps.map(([label, summary]) => ({ label, summary }))
      : (item.steps.length ? item.steps : fallback).map(label => ({ label, summary: `在已确认的任务范围内，整理「${label}」所需的信息与核对项。` }));
    const name = (sample?.file || `${item.name}任务说明`).replace(/[\\/:*?"<>|]/g, ' ');
    return {
      steps,
      delay: item.kind === 'agent' ? 2100 : 1600,
      checkpoints: [{ after: 1, title: '首个阶段已整理', summary: steps[0].summary,
        next: '按已确认的输入继续整理后续步骤和交付。' }],
      result: sample?.result ?? '本次演示已完成。任务说明记录了提交的输入、执行步骤和待核对事项。',
      points: ['可在文件中核对本次提交的配置和每一阶段的处理范围。'],
      files: [`${name}（演示）.docx`, '任务执行核对清单（演示）.md'],
    };
  }
  if (item.kind === 'skill') return {
    steps: skillSteps,
    delay: 1400,
    checkpoints: [
      { after: 1, title: '研究主题已核对', summary: '已从用户输入中提炼研究对象与核心问题，记录了本次拟查范围。', next: '组织检索词和初筛记录字段。' },
      { after: 3, title: '交付文件已整理', summary: '两份示例文件已分开呈现检索方案和初筛需要保留的字段。', next: '正式使用前按研究范围复核关键词和筛选口径。' },
    ],
    result: '示例任务已完成。两份文件分别整理了本次配置与检索框架，以及正式检索前要逐项核对的内容。',
    points: ['检索方案保留研究对象、服务形式和结局三组概念。', '初筛清单保留来源、重复题录和排除理由的记录位置。'],
    files: ['文献检索方案（演示）.docx', '文献初筛清单（演示）.md'],
  };
  const steps = item.id === '1046' ? agentSteps : item.steps.map((label, index) => ({
    label,
    ...innovationStages[index],
  }));
  return {
    steps,
    delay: 2800,
    checkpoints: [
      { after: 1, title: '研究范围已梳理', summary: '已记录配置中的研究问题、可用材料和需要团队确认的限制。', next: '将这些条件用于讨论检索范围和后续方案。' },
      { after: steps.length, title: '方案草案已整理', summary: '已将研究范围、资料收集和可行性检查项整理为演示交付。', next: '核对资料可用性，补齐未确认的条件。' },
    ],
    result: '示例任务已完成。方案框架包含研究范围、文献处理安排和综合方法，核对清单可以用来逐项完善正式方案。',
    points: ['先确认年龄范围、支持形式和主要结局。', '正式执行前，核对数据库范围、筛选规则和资料提取字段。'],
    files: [`${item.name}框架（演示）.docx`, '研究方案核对清单（演示）.md'],
  };
}
