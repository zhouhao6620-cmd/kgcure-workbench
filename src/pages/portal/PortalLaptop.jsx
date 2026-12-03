import '../../design-system/landing.css';

export function PortalLaptop({ children }) {
  return <div className="device-desktop">
    <div className="laptop-lid"><div className="device-screen">{children}</div></div>
    <div className="laptop-base" aria-hidden="true">
      <div className="laptop-deck"><i/><b/></div><div className="laptop-edge"/>
    </div>
  </div>;
}
