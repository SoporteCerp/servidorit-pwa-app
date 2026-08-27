import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { auth } from '../services/firebase';
import { logoutUser } from '../services/authService';

const navItems = [
  { path: '/', icon: '🏠', label: 'Inicio' },
  { path: '/clients', icon: '👥', label: 'Clientes' },
  { path: '/repairs', icon: '🔧', label: 'Reparaciones' },
  { path: '/inventory', icon: '📦', label: 'Inventario' },
  { path: '/invoices', icon: '📄', label: 'Facturas' },
];

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = auth.currentUser;

  const handleLogout = async () => {
    await logoutUser();
    navigate('/login');
  };

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="header-top">
          <div>
            <div className="header-greeting">Hola, {user?.displayName || 'Tecnico'}</div>
            <div className="header-date">{new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          </div>
          <div className="header-actions">
            <button className="icon-btn" onClick={() => navigate('/notifications')}>🔔</button>
            <button className="icon-btn" onClick={handleLogout}>🚪</button>
          </div>
        </div>
      </header>

      <main className="app-content">
        <Outlet />
      </main>

      <nav className="bottom-nav">
        {navItems.map(item => (
          <button
            key={item.path}
            className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
