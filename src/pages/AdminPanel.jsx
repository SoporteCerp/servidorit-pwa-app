import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDocuments } from '../services/firestoreService';
import { getStoreSettings, DEFAULT_STORE } from '../services/storeSettingsService';

export default function AdminPanel() {
  const navigate = useNavigate();
  const [store, setStore] = useState(DEFAULT_STORE);
  const [stats, setStats] = useState({
    total: 0, pending: 0, toDeliver: 0, unpaid: 0, lowStock: 0, clients: 0, revenueToday: 0
  });

  useEffect(() => { loadPanel(); }, []);

  const loadPanel = async () => {
    try {
      const [repairs, clients, inventory, invoices, storeData] = await Promise.all([
        getDocuments('repairs'),
        getDocuments('clients'),
        getDocuments('inventory'),
        getDocuments('invoices'),
        getStoreSettings()
      ]);
      setStore(storeData);

      const today = new Date().toDateString();
      const isToday = (t) => t && new Date(t).toDateString() === today;

      let revenueToday = 0;
      invoices.forEach(i => { if (isToday(i.issueDate || i.createdAt)) revenueToday += (i.total || 0); });

      setStats({
        total: repairs.length,
        pending: repairs.filter(r => ['recibido', 'diagnosticado', 'en_progreso'].includes(r.status)).length,
        toDeliver: repairs.filter(r => r.status === 'completado').length,
        unpaid: invoices.filter(i => i.paymentStatus !== 'pagado').length,
        lowStock: inventory.filter(i => i.quantity <= i.minStock).length,
        clients: clients.length,
        revenueToday
      });
    } catch (e) { console.error(e); }
  };

  const fmt = (n) => '$' + (n || 0).toLocaleString('es-PA');

  const statsList = [
    { icon: '⏳', label: 'Reparaciones pendientes', value: String(stats.pending), tone: stats.pending > 0 ? 'warn' : 'ok' },
    { icon: '📦', label: 'Completadas por entregar', value: String(stats.toDeliver), tone: stats.toDeliver > 0 ? 'info' : 'ok' },
    { icon: '💰', label: 'Facturado de hoy', value: fmt(stats.revenueToday), tone: 'ok' },
    { icon: '⚠️', label: 'Stock bajo', value: String(stats.lowStock), tone: stats.lowStock > 0 ? 'danger' : 'ok' }
  ];

  const tools = [
    { icon: '🔧', title: 'Reparaciones', desc: `${stats.total} registradas, ${stats.pending} pendientes`, path: '/repairs', count: stats.pending, countLabel: stats.pending > 0 ? `${stats.pending} pendientes` : '' },
    { icon: '👥', title: 'Clientes', desc: `${stats.clients} clientes en la base`, path: '/clients', count: null, countLabel: '' },
    { icon: '🧰', title: 'Inventario', desc: 'Repuestos, precios y stock', path: '/inventory', count: stats.lowStock, countLabel: stats.lowStock > 0 ? `${stats.lowStock} con stock bajo` : '' },
    { icon: '📄', title: 'Facturas', desc: 'Cobros y pagos', path: '/invoices', count: stats.unpaid, countLabel: stats.unpaid > 0 ? `${stats.unpaid} por cobrar` : '' },
    { icon: '🔔', title: 'Notificaciones', desc: 'Alertas y seguimiento', path: '/notifications', count: null, countLabel: '' },
    { icon: '🏪', title: 'Datos de la tienda', desc: 'Nombre, WhatsApp y horario', path: '/settings', count: null, countLabel: '' },
    { icon: '👤', title: 'Mi perfil', desc: 'Datos del tecnico y modo oscuro', path: '/profile', count: null, countLabel: '' },
    { icon: '🏠', title: 'Ver la app', desc: 'La vista normal del taller', path: '/', count: null, countLabel: '' }
  ];

  return (
    <>
      <div className="hero-banner mb-20">
        <div className="hero-title">👑 Panel {store.name || 'SoporteCerp'}</div>
        <div className="hero-text">Administracion del taller</div>
        <span className="hero-badge">{new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
      </div>

      <div className="panel-stats">
        {statsList.map(s => (
          <div key={s.label} className={`panel-stat panel-stat-${s.tone}`}>
            <div className="panel-stat-icon">{s.icon}</div>
            <div className="panel-stat-value">{s.value}</div>
            <div className="panel-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <h3 className="section-title" style={{ marginTop: 20 }}>Herramientas</h3>

      <div className="panel-grid">
        {tools.map(t => (
          <div key={t.path + t.title} className="panel-card" onClick={() => navigate(t.path)} role="button" tabIndex={0} aria-label={t.title}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(t.path); } }}>
            <div className="panel-card-top">
              <span className="panel-card-icon">{t.icon}</span>
              {t.count !== null && t.count > 0 && <span className="panel-card-badge">{t.count}</span>}
            </div>
            <div className="panel-card-title">{t.title}</div>
            <div className="panel-card-desc">{t.desc}</div>
            {t.countLabel && <div className="panel-card-note">{t.countLabel}</div>}
          </div>
        ))}
      </div>
    </>
  );
}