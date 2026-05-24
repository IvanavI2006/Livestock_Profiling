import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import logo from '../assets/logo.jpg';

const nav = [
  { to: '/', label: 'Dashboard', icon: 'ti-layout-dashboard', exact: true },
  { section: 'Livestock' },
  { to: '/pigs', label: 'Pigs', icon: 'ti-pig' },
  { section: 'Records' },
  { to: '/health', label: 'Health', icon: 'ti-stethoscope', sub: true },
  { to: '/vaccinations', label: 'Vaccinations', icon: 'ti-vaccine', sub: true },
  { to: '/breeding', label: 'Breeding', icon: 'ti-heart', sub: true },
  { to: '/weight-log', label: 'Weight Log', icon: 'ti-scale', sub: true },
];

function Clock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(t); }, []);
  const date = time.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: '2-digit', weekday: 'short' });
  const t = time.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return <div className="datetime">{date}<br />{t}</div>;
}

export default function Layout({ children }) {
  const location = useLocation();

  const pageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard';
    if (path === '/pigs') return 'Pigs';
    if (path === '/health') return 'Health Records';
    if (path === '/vaccinations') return 'Vaccinations';
    if (path === '/breeding') return 'Breeding';
    if (path === '/weight-log') return 'Weight Log';
    return '';
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <img src={logo} className="logo-icon" alt="logo" />
          <div>
            <div className="logo-text">Pig Profiling</div>
            <div className="logo-sub">Farm Management</div>
          </div>
        </div>
        <nav className="nav">
          {nav.map((item, i) =>
            item.section ? (
              <div key={i} className="nav-section">{item.section}</div>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={({ isActive }) => `nav-item${item.sub ? ' nav-sub' : ''}${isActive ? ' active' : ''}`}
              >
                <i className={`ti ${item.icon}`} />
                {item.label}
              </NavLink>
            )
          )}
        </nav>
      </aside>
      <div className="main">
        <div className="topbar">
          <div className="welcome">Welcome back, <span className="accent">Admin!</span></div>
          <Clock />
        </div>
        <div className="content">{children}</div>
      </div>
    </div>
  );
}
