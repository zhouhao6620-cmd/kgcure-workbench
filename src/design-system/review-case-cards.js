// Existing illustrations for the detail page cases.
const artwork = {
  workflow: `<svg viewBox="0 0 220 110" aria-hidden="true">
    <rect x="24" y="34" width="49" height="38" rx="7" fill="#fff" stroke="#bfcfff">
    </rect>
    <rect x="86" y="34" width="49" height="38" rx="7" fill="#fff" stroke="#d9ccef">
    </rect>
    <rect x="148" y="34" width="49" height="38" rx="7" fill="#fff" stroke="#b4decf">
    </rect>
    <path d="M73 53h13m49 0h13" stroke="#a3b1c5" stroke-width="2">
    </path>
    <circle cx="48" cy="46" r="5" fill="#cbdafa">
    </circle>
    <path d="M38 59h20" stroke="#d9e0ec" stroke-width="3">
    </path>
    <circle cx="110" cy="46" r="5" fill="#ddd1f0">
    </circle>
    <path d="M99 59h22" stroke="#d9e0ec" stroke-width="3">
    </path>
    <circle cx="173" cy="46" r="5" fill="#bfe7d4">
    </circle>
    <path d="M163 59h20" stroke="#d9e0ec" stroke-width="3">
    </path>
    </svg>`,
  table: `<svg viewBox="0 0 220 110" aria-hidden="true">
    <rect x="24" y="23" width="172" height="65" rx="7" fill="#fff" stroke="#cdd7e5">
    </rect>
    <path d="M24 42h172M24 58h172M24 74h172M89 23v65M149 23v65" stroke="#e0e5ec">
    </path>
    <rect x="90" y="43" width="59" height="14" fill="#e9f6f0">
    </rect>
    <rect x="150" y="59" width="45" height="14" fill="#edf2ff">
    </rect>
    <path d="M37 32h28M99 32h30M157 32h26" stroke="#b5c5dc" stroke-width="3" stroke-linecap="round">
    </path>
    </svg>`,
  chart: `<svg viewBox="0 0 220 110" aria-hidden="true">
    <rect x="28" y="20" width="164" height="72" rx="7" fill="#fff" stroke="#d7dde7">
    </rect>
    <path d="M44 78h132M44 78V35" stroke="#cbd5e1">
    </path>
    <rect x="53" y="54" width="15" height="24" rx="2" fill="#cbdafa">
    </rect>
    <rect x="81" y="41" width="15" height="37" rx="2" fill="#a9c5ff">
    </rect>
    <rect x="109" y="60" width="15" height="18" rx="2" fill="#bddfd1">
    </rect>
    <rect x="137" y="34" width="15" height="44" rx="2" fill="#89c9b0">
    </rect>
    <path d="M49 43l39-17 43 13 28-9" fill="none" stroke="#829cbb" stroke-width="2" stroke-dasharray="3,3">
    </path>
    </svg>`,
  document: `<svg viewBox="0 0 220 110" aria-hidden="true">
    <rect x="40" y="13" width="140" height="85" rx="6" fill="#fff" stroke="#cbd6ed">
    </rect>
    <rect x="54" y="27" width="82" height="5" rx="2" fill="#bac9e1">
    </rect>
    <rect x="54" y="41" width="110" height="3" rx="2" fill="#dfe5ed">
    </rect>
    <rect x="54" y="51" width="93" height="3" rx="2" fill="#dfe5ed">
    </rect>
    <rect x="54" y="61" width="108" height="3" rx="2" fill="#dfe5ed">
    </rect>
    <rect x="54" y="75" width="48" height="11" rx="3" fill="#e7f0ff">
    </rect>
    <rect x="109" y="75" width="54" height="11" rx="3" fill="#eaf6f0">
    </rect>
    </svg>`,
};

const reviewCovers = {
  agent: [
    { category: '科研选题', artwork: artwork.workflow },
    { category: 'Meta 预研', artwork: artwork.table },
    { category: '队列研究', artwork: artwork.chart },
    { category: '立项设计', artwork: artwork.document },
  ],
  skill: [
    { category: '论文精读', artwork: artwork.document },
    { category: '证据核验', artwork: artwork.table },
    { category: '组会汇报', artwork: artwork.workflow },
    { category: '图表解析', artwork: artwork.chart },
  ],
};

export function detailCaseCards(item) {
  if (item.examples) {
    return item.examples.map(({ cardTitle, category }, i) => ({
      title: cardTitle, category, artwork: reviewCovers.skill[i].artwork,
    }));
  }
  if (item.reviewCases) {
    return item.reviewCases.map((title, index) => ({ title, ...reviewCovers[item.kind][index] }));
  }
  return (item.cases ?? []).map(entry => ({
    title: entry.name, category: item.category || '科研案例', artwork: artwork.document,
  }));
}
