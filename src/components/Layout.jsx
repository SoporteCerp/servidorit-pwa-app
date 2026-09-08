import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { auth } from '../services/firebase';
import { logoutUser, getUserRole } from '../services/authService';
import { getDocuments } from '../services/firestoreService';
import WhatsAppFloat from './WhatsAppFloat';

const navItems = [
  { path: '/', icon: '🏠', label: 'Inicio' },
  { path: '/clients', icon: '👥', label: 'Clientes' },
  { path: '/repairs', icon: '🔧', label: 'Reparaciones' },
  { path: '/inventory', icon: '📦', label: 'Inventario' },
  { path: '/invoices', icon: '📄', label: 'Facturas' },
];

const countNotifications = async () => {
  try {
    const [repairs, inventory] = await Promise.all([getDocuments('repairs'), getDocuments('inventory')]);
    let count = 0;
    repairs.forEach(r => {
      if (['recibido', 'diagnosticado', 'en_progreso'].includes(r.status) && r.entryDate) {
        const days = Math.ceil((Date.now() - new Date(r.entryDate)) / 86400000);
        if (days > 3) count += 1;
      }
      if (r.status === 'completado') count += 1;
    });
    inventory.forEach(i => { if (i.quantity <= i.minStock) count += 1; });
    return count;
  } catch {
    return 0;
  }
};

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = auth.currentUser;
  const [role, setRole] = useState('');
  const [notifCount, setNotifCount] = useState(0);

  useEffect(() => {
    getUserRole(user?.uid).then(setRole).catch(() => {});
  }, [user]);

  useEffect(() => {
    let active = true;
    countNotifications().then(c => { if (active) setNotifCount(c); });
    return () => { active = false; };
  }, [location.pathname]);

  useEffect(() => {
    document.title = notifCount > 0 ? '(' + notifCount + ') SoporteCerp' : 'SoporteCerp - Reparaciones';
  }, [notifCount]);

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
          <div className="header-brand" onClick={() => navigate('/')}>
            <div className="header-logo">🔧</div>
            <div style={{ minWidth: 0 }}>
              <div className="header-greeting">
                {role === 'admin' ? '👑 ' : ''}Hola, {user?.displayName || 'Tecnico'}
              </div>
              <div className="header-date">{new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
            </div>
          </div>
          <div className="header-actions">
            {role === 'admin' && (
              <button className="icon-btn" onClick={() => navigate('/panel')} aria-label="Panel Premium" title="Panel Premium">👑</button>
            )}
            <button className="icon-btn" onClick={() => navigate('/notifications')} aria-label="Notificaciones">
              🔔
              {notifCount > 0 && <span className="cart-badge">{notifCount}</span>}
            </button>
            <button className="icon-btn" onClick={() => navigate('/profile')} aria-label="Perfil">👤</button>
            <button className="icon-btn" onClick={handleLogout} aria-label="Cerrar sesion">🚪</button>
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

      <WhatsAppFloat />
    </div>
  );
}