import { FaqButton } from '../ui/FaqChat.jsx';
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BookOpenCheck,
  CircleHelp,
  ClipboardList,
  GraduationCap,
  History,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSocket } from '../../context/SocketContext.jsx';
import { initials } from '../../utils/format.js';

const STUDENT_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/quizzes', label: 'Quizzes', icon: BookOpenCheck },
  { to: '/history', label: 'History', icon: History },
  { to: '/contact', label: 'Contact us', icon: MessageSquare },
];

const TEACHER_NAV = [
  { to: '/teacher/quizzes', label: 'Quizzes', icon: ClipboardList },
  { to: '/teacher/subjects', label: 'Subjects & topics', icon: Layers },
  { to: '/teacher/questions', label: 'Question bank', icon: CircleHelp },
  { to: '/contact', label: 'Contact us', icon: MessageSquare },
];

/** Sidebar + top bar shared by every logged-in page. */
export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const { connected, onlineStats } = useSocket();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const isTeacher = user?.role === 'teacher';
  const nav = isTeacher ? TEACHER_NAV : STUDENT_NAV;

  useEffect(() => setOpen(false), [location.pathname]); // close the mobile menu after navigating

  if (!user) {
    return <Outlet />;
  }

  return (
    <div className="shell">
      <div className={`scrim ${open ? 'open' : ''}`} onClick={() => setOpen(false)} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-mark"><GraduationCap size={22} /></span>
          EDUNEX
        </div>

        <nav className="nav">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
          <FaqButton />
        </nav>

        <div className="sidebar-foot">
          <div className="user-chip">
            <span className="avatar">{initials(user.name)}</span>
            <div style={{ minWidth: 0 }}>
              <strong>{user.name}</strong>
              <span className="small muted">{isTeacher ? 'Teacher' : 'Student'}</span>
            </div>
          </div>
          <div className="row spread small muted" style={{ padding: '0 8px' }} aria-live="polite">
            <span className="row" style={{ gap: 6 }}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: connected ? 'var(--good)' : 'var(--ink-faint)',
                }}
              />
              {connected ? 'Live' : 'Connecting…'}
            </span>
            {connected && onlineStats.total > 0 && <span>{onlineStats.total} online</span>}
          </div>
          <button className="btn btn-ghost btn-sm" onClick={logout}><LogOut size={16} /> Log out</button>
        </div>
      </aside>

      <main className="content">
        <div className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
        </div>
        {/* key = path so each page fades in */}
        <div className="page" key={location.pathname}>{children || <Outlet />}</div>
      </main>
    </div>
  );
}
