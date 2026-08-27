import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDocuments, updateDocument } from '../services/firestoreService';

const statuses = [
  { value: 'recibido', label: 'Recibido', icon: '📥', color: '#6B7280' },
  { value: 'diagnosticado', label: 'Diagnosticado', icon: '🔍', color: '#8B5CF6' },
  { value: 'en_progreso', label: 'En Progreso', icon: '⚙️', color: '#3B82F6' },
  { value: 'esperando_repuesto', label: 'Esperando Repuesto', icon: '📦', color: '#F59E0B' },
  { value: 'completado', label: 'Completado', icon: '✅', color: '#10B981' },
  { value: 'entregado', label: 'Entregado', icon: '🎉', color: '#059669' },
  { value: 'cancelado', label: 'Cancelado', icon: '❌', color: '#EF4444' }
];

export default function RepairDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [repair, setRepair] = useState(null);
  const [statusModal, setStatusModal] = useState(false);
  const [costModal, setCostModal] = useState(false);
  const [costs, setCosts] = useState({ diagnosticCost: '', laborCost: '' });

  useEffect(() => { loadRepair(); }, [id]);

  const loadRepair = async () => {
    const all = await getDocuments('repairs');
    const found = all.find(r => r.id === id);
    if (found) {
      setRepair(found);
      setCosts({ diagnosticCost: found.diagnosticCost || 0, laborCost: found.laborCost || 0 });
    }
  };

  const changeStatus = async (newStatus) => {
    await updateDocument('repairs', id, { status: newStatus });
    setRepair({ ...repair, status: newStatus });
    setStatusModal(false);
  };

  const updateCosts = async () => {
    const d = parseFloat(costs.diagnosticCost) || 0;
    const l = parseFloat(costs.laborCost) || 0;
    const total = d + l + (repair.partsCost || 0);
    await updateDocument('repairs', id, { diagnosticCost: d, laborCost: l, totalCost: total });
    setRepair({ ...repair, diagnosticCost: d, laborCost: l, totalCost: total });
    setCostModal(false);
  };

  if (!repair) return <div className="empty-state"><div className="empty-icon">⏳</div></div>;

  const statusInfo = statuses.find(s => s.value === repair.status) || statuses[0];

  return (
    <>
      <div className="status-header" style={{ background: statusInfo.color }}>
        <div className="icon">{statusInfo.icon}</div>
        <div className="text">{statusInfo.label}</div>
        <button className="change-status-btn" onClick={() => setStatusModal(true)}>Cambiar Estado</button>
      </div>

      <div style={{background:'#fff',padding:'15px 20px',textAlign:'center',borderBottom:'1px solid var(--gray-200)'}}>
        <div style={{fontWeight:700,fontSize:18}}>{repair.ticketNumber}</div>
        <div style={{fontSize:13,color:'var(--gray-500)',marginTop:4}}>
          Ingreso: {repair.entryDate ? new Date(repair.entryDate).toLocaleDateString() : 'Sin fecha'}
        </div>
      </div>

      <div className="detail-section">
        <h3 className="section-title mb-15">Dispositivo</h3>
        <div className="card">
          <div className="info-row"><span className="info-label">Tipo</span><span className="info-value">{repair.deviceType}</span></div>
          <div className="info-row"><span className="info-label">Marca</span><span className="info-value">{repair.brand || '-'}</span></div>
          <div className="info-row"><span className="info-label">Modelo</span><span className="info-value">{repair.model || '-'}</span></div>
          <div className="info-row" style={{borderBottom:'none'}}><span className="info-label">Problema</span></div>
          <p style={{fontSize:14,color:'var(--gray-700)',lineHeight:1.5}}>{repair.problemDescription}</p>
        </div>
      </div>

      <div className="detail-section">
        <h3 className="section-title mb-15">Costos</h3>
        <div className="cost-card" onClick={() => setCostModal(true)}>
          <div className="cost-row"><span className="cost-label">Diagnostico</span><span className="cost-value">${repair.diagnosticCost || 0}</span></div>
          <div className="cost-row"><span className="cost-label">Mano de Obra</span><span className="cost-value">${repair.laborCost || 0}</span></div>
          <div className="cost-row"><span className="cost-label">Repuestos</span><span className="cost-value">${repair.partsCost || 0}</span></div>
          <div className="cost-row total"><span className="cost-label">TOTAL</span><span className="cost-value">${repair.totalCost || 0}</span></div>
          <div className="edit-hint">Toca para editar costos</div>
        </div>
      </div>

      {statusModal && (
        <div className="modal-overlay" onClick={() => setStatusModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Cambiar Estado</h2>
            <div className="status-list">
              {statuses.map(s => (
                <div key={s.value} className={`status-option ${repair.status === s.value ? 'active' : ''}`} onClick={() => changeStatus(s.value)}>
                  <span className="icon">{s.icon}</span>
                  <span className="label">{s.label}</span>
                </div>
              ))}
            </div>
            <button className="btn btn-outline" onClick={() => setStatusModal(false)}>Cancelar</button>
          </div>
        </div>
      )}

      {costModal && (
        <div className="modal-overlay" onClick={() => setCostModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Actualizar Costos</h2>
            <div className="form-group">
              <input className="form-input" placeholder="Costo diagnostico" value={costs.diagnosticCost} onChange={e => setCosts({...costs, diagnosticCost: e.target.value})} type="number" />
            </div>
            <div className="form-group">
              <input className="form-input" placeholder="Costo mano de obra" value={costs.laborCost} onChange={e => setCosts({...costs, laborCost: e.target.value})} type="number" />
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setCostModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={updateCosts}>Guardar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
