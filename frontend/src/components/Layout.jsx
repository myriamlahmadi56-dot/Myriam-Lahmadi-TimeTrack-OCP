import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Icon from './Icon'

const PAGE_TITLES = {
  '/': 'Tableau de bord',
  '/pointage': 'Nouveau pointage',
  '/historique': 'Mes feuilles de temps',
  '/validation': 'Validation des feuilles',
  '/rapports': 'Rapports & Statistiques',
  '/gestion': 'Gestion du système',
}

function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const empNav = [
    { path: '/', icon: 'home', label: 'Tableau de bord' },
    { path: '/pointage', icon: 'clock', label: 'Nouveau pointage' },
    { path: '/historique', icon: 'list', label: 'Mes feuilles' },
  ]
  const respNav = [
    { path: '/', icon: 'home', label: 'Tableau de bord' },
    { path: '/validation', icon: 'check', label: 'Validation' },
    { path: '/historique', icon: 'list', label: 'Tous les pointages' },
    { path: '/rapports', icon: 'chart', label: 'Rapports & Stats' },
    { path: '/gestion', icon: 'settings', label: 'Gestion système' },
  ]

  const nav = user?.role === 'responsable' || user?.role === 'admin' ? respNav : empNav

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-inner">
          <div className="sidebar-logo-icon">
            <svg viewBox="0 0 24 24" fill="white" width="20" height="20">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
          <div>
            <div className="sidebar-logo-text">TimeTrack</div>
            <div className="sidebar-logo-sub">OCP Group</div>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section">
          <div className="nav-section-title">
            {user?.role === 'employe' ? 'Mon espace' : 'Management'}
          </div>
          {nav.map(item => (
            <button
              key={item.path}
              className={`nav-item ${pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <Icon name={item.icon} size={16} />
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      <div className="sidebar-user">
        <div className="sidebar-user-inner">
          <div className="avatar avatar-md">{user?.avatar}</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: 'white' }}>{user?.nom}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>
              {user?.role === 'responsable' ? 'Responsable' : user?.role === 'admin' ? 'Admin' : 'Employé'}
            </div>
          </div>
          <button className="logout-btn" onClick={logout} title="Déconnexion">
            <Icon name="logout" size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}

function Topbar() {
  const { pathname } = useLocation()
  const title = PAGE_TITLES[pathname] || 'TimeTrack OCP'
  const dateStr = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  })

  return (
    <div className="topbar">
      <div className="topbar-title">{title}</div>
      <div className="topbar-date">{dateStr}</div>
    </div>
  )
}

export default function Layout() {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Topbar />
        <div className="page-body">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
