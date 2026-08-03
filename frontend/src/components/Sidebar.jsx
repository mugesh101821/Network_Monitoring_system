import { NavLink } from 'react-router-dom';

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">NetWatch<span className="dot">.</span></div>
      <div className="sidebar-sub">network monitoring</div>

      <nav>
        <NavLink to="/" end className={({isActive}) => 'nav-link' + (isActive ? ' active' : '')}>
          Dashboard
        </NavLink>
        <NavLink to="/devices" className={({isActive}) => 'nav-link' + (isActive ? ' active' : '')}>
          Devices
        </NavLink>
        <NavLink to="/logs" className={({isActive}) => 'nav-link' + (isActive ? ' active' : '')}>
          Monitoring Logs
        </NavLink>
        <NavLink to="/alerts" className={({isActive}) => 'nav-link' + (isActive ? ' active' : '')}>
          Alerts
        </NavLink>
        <NavLink to="/reports" className={({isActive}) => 'nav-link' + (isActive ? ' active' : '')}>
          Reports
        </NavLink>
      </nav>
    </aside>
  );
}
