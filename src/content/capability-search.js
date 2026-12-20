import { BUSINESS_AGENTS, BUSINESS_SKILLS } from './catalog.js';
import { COMMUNITY_SKILL_EXAMPLES } from './community-skill-examples.js';
import { REVIEW_CAPABILITIES } from './review-capabilities.js';

export const CAPABILITY_SEARCH_PATH = '/workspace/capability-search';

export const capabilityChannels = {
  skill: [...REVIEW_CAPABILITIES.filter(item => item.kind === 'skill'), ...BUSINESS_SKILLS.flatMap((item, index) => {
    const example = index < 6 && index % 2 === 1 ? COMMUNITY_SKILL_EXAMPLES[(index - 1) / 2] : null;
    return example ? [item, example] : [item];
  })],
  agent: [REVIEW_CAPABILITIES.find(item => item.kind === 'agent'), ...BUSINESS_AGENTS],
};

export function capabilitySearchPath(kind, keyword = '') {
  const params = new URLSearchParams({ kind });
  if (keyword.trim()) params.set('q', keyword.trim());
  return `${CAPABILITY_SEARCH_PATH}?${params}`;
}

export function capabilityTags(item) {
  return item.tags ?? [...new Set([item.group, item.category].filter(Boolean))];
}

export function searchCapabilities(kind, keyword) {
  const normalize = value => value.normalize('NFKC').toLowerCase();
  const terms = normalize(keyword).split(/\s+/).filter(Boolean);
  return capabilityChannels[kind].filter(item => {
    const searchText = normalize([item.name, item.alias, item.description, item.category,
      item.group, ...capabilityTags(item)].filter(Boolean).join(' '));
    return terms.every(term => searchText.includes(term));
  });
}
