import { CaseCategory } from '../design-preview/components.jsx';

export function TaskCaseCards({ cases, onOpenCase, detail = false }) {
  return <div className={'ds-task-case-grid' + (detail ? ' ds-task-case-grid--detail' : '')}>
    {cases.map(({ title, category, artwork }, index) => <button key={index} type="button"
      className="ds-task-case-card ds-card-interaction-trigger" data-case-index={index}
      onClick={onOpenCase ? () => onOpenCase(index) : undefined}>
      <span className="ds-task-case-cover ds-card-interaction">
        <CaseCategory>{category}</CaseCategory>
        <span className="ds-task-case-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: artwork }}/>
      </span>
      <span className="ds-task-case-title" title={title}>{title}</span>
    </button>)}
  </div>;
}
