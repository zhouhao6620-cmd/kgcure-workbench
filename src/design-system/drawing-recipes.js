export const AUTO = '自动';

export const RECIPES = [
  { name: AUTO, color: AUTO, style: AUTO, lang: AUTO, bg: AUTO },
  { name: '论文机制图', color: 'Nature 参考（NPG）', style: '学术简约', lang: '英文', bg: '纯白' },
  { name: '实验分组图', color: 'Okabe–Ito', style: '学术简约', lang: '英文', bg: '纯白' },
  { name: '数据热图', color: 'Viridis', style: '学术简约', lang: AUTO, bg: '纯白' },
];

export const CATEGORICAL_PALETTES = [
  { name: 'Nature 参考（NPG）', note: '机制图、图文摘要', colors: ['#E64B35', '#4DBBD5', '#00A087', '#3C5488', '#F39B7F'] },
  { name: 'Okabe–Ito', note: '多组比较、色觉友好', colors: ['#E69F00', '#56B4E9', '#009E73', '#F0E442', '#0072B2'] },
  { name: 'ColorBrewer Set2', note: '分类分组、示意图', colors: ['#66C2A5', '#FC8D62', '#8DA0CB', '#E78AC3', '#A6D854'] },
  { name: 'BMJ 指南参考', note: '临床流程、医学信息图', colors: ['#2A6EBB', '#F0AB00', '#C50084', '#7D5CC6', '#E37222'] },
  { name: 'Science 参考（AAAS）', note: '实验比较、机制图', colors: ['#3B4992', '#EE0000', '#008B45', '#631879', '#008280'] },
  { name: 'NEJM 参考', note: '临床研究、医学机制', colors: ['#BC3C29', '#0072B5', '#E18727', '#20854E', '#7876B1'] },
  { name: 'Lancet 参考', note: '医学研究、多组比较', colors: ['#00468B', '#ED0000', '#42B540', '#0099B4', '#925E9F'] },
];

export const NUMERIC_PALETTES = [
  { name: 'Viridis', note: '连续数值、热图', colors: ['#440154', '#482475', '#414487', '#355F8D', '#2A788E', '#21918C', '#22A884', '#44BF70', '#7AD151', '#BDDF26', '#FDE725'] },
  { name: 'Cividis', note: '连续数值、色觉友好', colors: ['#00224E', '#083370', '#35456C', '#4F576C', '#666970', '#7D7C78', '#948E77', '#AEA371', '#C8B866', '#E5CF52', '#FEE838'] },
  { name: 'RdBu', note: '正负差异、双向变化', colors: ['#053061', '#2166AC', '#4393C3', '#92C5DE', '#D1E5F0', '#F7F7F7', '#FDDBC7', '#F4A582', '#D6604D', '#B2182B', '#67001F'] },
];

export const PICTURE_SETTINGS = [
  ['style', '视觉风格', [AUTO, '学术简约', '扁平插画', '线稿示意', '三维质感', '医学写实']],
  ['lang', '标签语言', [AUTO, '中文', '英文', '中英双语']],
  ['bg', '图片背景', [AUTO, '纯白', '透明', '深色']],
];

export function isNumericPalette(name) {
  return NUMERIC_PALETTES.some(palette => palette.name === name);
}

export function createRecipe({ color, style, lang, bg }) {
  return { color, style, lang, bg };
}

export function getRecipeName(settings) {
  const matching = RECIPES.find(recipe =>
    recipe.color === settings.color && PICTURE_SETTINGS.every(([key]) => recipe[key] === settings[key])
  );
  return matching?.name ?? '自定义';
}
