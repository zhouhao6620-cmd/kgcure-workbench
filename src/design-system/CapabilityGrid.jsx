import { useLayoutEffect, useRef, useState } from 'react';
import { AgentCard, SkillCard } from '../design-preview/components.jsx';

export function useCapabilityGrid(kind) {
  const grid = useRef(null);
  const [columns, setColumns] = useState(1);
  useLayoutEffect(() => {
    const updateColumns = () => {
      const tracks = getComputedStyle(grid.current).gridTemplateColumns;
      setColumns(tracks.trim().split(/\s+/).length);
    };
    updateColumns();
    window.addEventListener('resize', updateColumns);
    return () => window.removeEventListener('resize', updateColumns);
  }, [kind]);
  return { grid, pageSize: columns * (kind === 'skill' ? 5 : 6) };
}

export function CapabilityGrid({ grid, kind, items, canOpen, onOpen, onUnavailable }) {
  const isSkill = kind === 'skill';
  const Card = isSkill ? SkillCard : AgentCard;
  return <div ref={grid} className={isSkill ? 'sp-skill-grid' : 'sp-agent-grid'}>
    {items.map(item => <Card key={item.id} item={item} context="channel" unavailable={!canOpen(item)}
      onDetail={onOpen} onUnavailable={onUnavailable}/>)}
  </div>;
}
