import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDocuments } from '../services/firestoreService';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ repairs: 0, pending: 0, completed: 0, clients: 0, lowStock: 0 });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [repairs, clients, inventory] = await Promise.all([
        getDocuments('repairs'),
        getDocuments('clients'),
        getDocuments('inventory')
      ]);
      setStats({
        repairs: repairs.length,
        pending: repairs.filter(r => ['recibido','diagnosticado','en_progreso'].includes(r.status)).length,
        completed: repairs.filter(r => r.status === 'completado' || r.status === 'entregado').length,
        clients: clients.length,
        lowStock: inventory.filter(i => i.quantity <= i.minStock).length
      });
    } catch (e) { console.error(e); }
  };

  return (
    <>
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
