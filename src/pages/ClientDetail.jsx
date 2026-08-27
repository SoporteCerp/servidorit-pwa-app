import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDocuments } from '../services/firestoreService';

export default function ClientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [repairs, setRepairs] = useState([]);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    const clients = await getDocuments('clients');
    const found = clients.find(c => c.id === id);
    setClient(found);
    const allRepairs = await getDocuments('repairs');
    setRepairs(allRepairs.filter(r => r.clientId === id));
  };

  const statusColors = {
    recibido: '#6B7280', diagnosticado: '#8B5CF6', en_progreso: '#3B82F6',
    esperando_repuesto: '#F59E0B', completado: '#10B981', entregado: '#059669', cancelado: '#EF4444'
  };

  if (!client) return <div className="empty-state"><div className="empty-icon">⏳</div></div>;

  return (
    <>
      <div className="detail-header" style={{ background: 'var(--primary)' }}>
        <div className="detail-avatar">{client.name?.charAt(0).toUpperCase()}</div>
        <div className="detail-name">{client.name}</div>
        <div className="detail-meta">📱 {client.phone}</div>
        {client.email && <div className="detail-meta">📧 {client.email}</div>}
        {client.address && <div className="detail-meta">📍 {client.address}</div>}
      </div>

      <div className="detail-section">
        <h3 className="section-title mb-15">Estadisticas</h3>
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-number">{repairs.length}</div>
            <div className="stat-label">Reparaciones</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">${repairs.reduce((s, r) => s + (r.totalCost || 0), 0).toFixed(0)}</div>
            <div className="stat-label">Total Gastado</div>
          </div>
        </div>
      </div>

      <div className="detail-section">
        <h3 className="section-title mb-15">Historial</h3>
        {repairs.length === 0 ? (
          <div className="empty-state"><div className="empty-text">Sin reparaciones</div></div>
        ) : repairs.map(r => (
          <div key={r.id} className="repair-card" onClick={() => navigate(`/repairs/${r.id}`)}>
            <div className="repair-header">
              <span className="repair-ticket">{r.ticketNumber}</span>
              <span className={`badge badge-${r.status}`}>{r.status}</span>
            </div>
            <div className="repair-device">{r.brand} {r.model}</div>
            <div className="repair-problem">{r.problemDescription}</div>
            <div className="repair-footer">
              <span className="repair-cost">${r.totalCost || 0}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
