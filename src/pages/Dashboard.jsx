import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDocuments } from '../services/firestoreService';
import { getStoreSettings, DEFAULT_STORE } from '../services/storeSettingsService';
import { SkeletonGrid } from '../components/Skeleton';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ repairs: 0, pending: 0, completed: 0, clients: 0, lowStock: 0, revenue: 0 });
  const [store, setStore] = useState(DEFAULT_STORE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [repairs, clients, inventory, storeData] = await Promise.all([
        getDocuments('repairs'),
        getDocuments('clients'),
        getDocuments('inventory'),
        getStoreSettings()
      ]);
      setStore(storeData);
      setStats({
        repairs: repairs.length,
        pending: repairs.filter(r => ['recibido', 'diagnosticado', 'en_progreso'].includes(r.status)).length,
        completed: repairs.filter(r => r.status === 'completado' || r.status === 'entregado').length,
        clients: clients.length,
        lowStock: inventory.filter(i => i.quantity <= i.minStock).length,
        revenue: repairs.filter(r => r.status === 'entregado').reduce((s, r) => s + (r.totalCost || 0), 0)
      });
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  if (loading) {
    return (
      <>
        <div className="hero-banner mb-20">
          <div className="hero-title">SoporteCerp</div>
          <div className="hero-text">Reparacion de PC y laptops</div>
        </div>
        <SkeletonGrid count={4} />
        <h3 className="section-title" style={{ marginTop: 20 }}>Acciones Rapidas</h3>
        <SkeletonGrid count={3} />
      </>
    );
  }

  return (
    <>
      <div className="hero-banner">
        <div className="hero-title">{store.name || 'SoporteCerp'}</div>
        <div className="hero-text">{store.tagline || 'Reparacion de PC y laptops'}</div>
        {store.hours && <span className="hero-badge">🕒 {store.hours}</span>}
      </div>

      <div className="stat-grid">
        <div className="stat-card" onClick={() => navigate('/repairs')}>
          <span className="stat-icon">🔧</span>
          <div className="stat-number">{stats.repairs}</div>
          <div className="stat-label">Total Reparaciones</div>
        </div>
        <div className="stat-card warning" onClick={() => navigate('/repairs')}>
          <span className="stat-icon">⏳</span>
          <div className="stat-number">{stats.pending}</div>
          <div className="stat-label">Pendientes</div>
        </div>
        <div className="stat-card success" onClick={() => navigate('/repairs')}>
          <span className="stat-icon">✅</span>
          <div className="stat-number">{stats.completed}</div>
          <div className="stat-label">Completadas</div>
        </div>
        <div className="stat-card" onClick={() => navigate('/clients')}>
          <span className="stat-icon">👥</span>
          <div className="stat-number">{stats.clients}</div>
          <div className="stat-label">Clientes</div>
        </div>
        <div className="stat-card" onClick={() => navigate('/invoices')}>
          <span className="stat-icon">💰</span>
          <div className="stat-number">${stats.revenue.toFixed(0)}</div>
          <div className="stat-label">Facturado</div>
        </div>
        {stats.lowStock > 0 && (
          <div className="stat-card danger" onClick={() => navigate('/inventory')}>
            <span className="stat-icon">⚠️</span>
            <div className="stat-number">{stats.lowStock}</div>
            <div className="stat-label">Stock Bajo</div>
          </div>
        )}
      </div>

      <h3 className="section-title">Acciones Rapidas</h3>
      <button className="action-btn" onClick={() => navigate('/repairs', { state: { addNew: true } })}>
        <span className="action-icon">➕</span>
        <span className="action-label">Nueva Reparacion</span>
      </button>
      <button className="action-btn" onClick={() => navigate('/clients', { state: { addNew: true } })}>
        <span className="action-icon">👤</span>
        <span className="action-label">Nuevo Cliente</span>
      </button>
      <button className="action-btn" onClick={() => navigate('/inventory')}>
        <span className="action-icon">📦</span>
        <span className="action-label">Ver Inventario</span>
      </button>
    </>
  );
}