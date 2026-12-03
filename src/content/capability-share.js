export const capabilityShareEntry = '/share';

export function capabilitySharePath(item) {
  const query = new URLSearchParams({ kind: item.kind, id: item.id });
  return `${capabilityShareEntry}?${query}`;
}
