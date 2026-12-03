import { sitePath } from '../../site-path.js';
import { institutions } from './content.js';
import '../../design-system/landing.css';

export function InstitutionReel({ rows }) {
  return <div className="portal-reel">
    {Array.from({ length: rows }, (_, row) => {
      const items = institutions.filter((_, index) => index % rows === row);
      return <div key={row} className="portal-logo-lane" tabIndex={0} role="group" aria-label={`第 ${row + 1} 行机构标识`}>
        <div className="portal-logo-track">
          {[0, 1].map(copy => <div key={copy} className="portal-logo-group" aria-hidden={copy === 1 || undefined}>
            {items.map(([file, name]) => <div key={file} className="portal-logo-card">
              <img loading="lazy" src={sitePath(`/landing-art/portal/${file}.png`)} alt=""/><span>{name}</span>
            </div>)}
          </div>)}
        </div>
      </div>;
    })}
  </div>;
}
