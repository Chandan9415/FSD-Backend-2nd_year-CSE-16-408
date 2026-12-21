import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';

export default function Layout() {
  const { user, logout } = useAuth();
  const [unread, setUnread] = useState(0);
  const loc = useLocation();

  useEffect(() => {
    api.get('/notifications').then((r) => setUnread(r.data.filter((n) => !n.read).length)).catch(() => {});
  }, [loc.pathname]);

  const staff = user.role !== 'Employee';
  const links = [
    ['/', 'Dashboard', true],
    ['/employees', 'Employees', staff],
    ['/departments', 'Departments', staff],
    ['/attendance', 'Attendance', true],
    ['/leaves', 'Leaves', true],
    ['/payroll', user.role === 'Admin' ? 'Payroll' : 'My salary slips', true],
    ['/notifications', `Notifications${unread ? ` (${unread})` : ''}`, true],
  ];

  return (
    <div className="d-flex flex-column flex-md-row">
      <aside className="sidebar p-3 d-flex flex-column">
        <h5 className="text-white mb-4">HRMS</h5>
        <nav className="nav flex-md-column gap-1">
          {links.filter((l) => l[2]).map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className="nav-link">{label}</NavLink>
          ))}
        </nav>
        <div className="mt-auto pt-4 text-white-50 small">
          <div className="text-white">{user.name}</div>
          <div className="mb-2">{user.role}</div>
          <button className="btn btn-sm btn-outline-light" onClick={logout}>Log out</button>
        </div>
      </aside>
      <main className="flex-grow-1 p-3 p-md-4" style={{ minWidth: 0 }}>
        <Outlet />
      </main>
    </div>
  );
}
