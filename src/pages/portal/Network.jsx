import { lazy, Suspense, useEffect, useState } from 'react';
import { InstitutionReel } from './InstitutionReel.jsx';

const PeerCards=lazy(()=>import('./PeerCards.jsx'));
const narrow='(max-width:699px)';

export default function Network() {
  const [rowCount,setRowCount]=useState(()=>matchMedia(narrow).matches?2:3);
  useEffect(()=>{
    const width=matchMedia(narrow);
    const updateWidth=()=>setRowCount(width.matches?2:3);
    width.addEventListener('change',updateWidth);
    return ()=>width.removeEventListener('change',updateWidth);
  },[]);
  return <section id="partners" className="portal-section portal-network" aria-labelledby="portal-partners-title"><div className="portal-shell">
    <header className="portal-intro">
      <h2 id="portal-partners-title"><span>众多机构与<span className="portal-partners-emphasis">科研同行</span>，</span><span>都在选择数愈KGcure</span></h2>
      <p>三甲医院、全球药械企业、高校、生物公司都在用</p>
    </header>
    <InstitutionReel rows={rowCount}/>
    <Suspense fallback={<div className="portal-peers" aria-busy="true"/>}><PeerCards/></Suspense>
  </div></section>;
}
