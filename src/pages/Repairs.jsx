import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getDocuments, addDocument, deleteDocument } from '../services/firestoreService';
import { toast } from '../components/Toast';
import { SkeletonList } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';

export default function Repairs() {
  const navigate = useNavigate();
  const location = useLocation();
  const [repairs, setRepairs] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('todos');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ clientId: '', deviceType: 'laptop', brand: '', model: '', problemDescription: '' });

  const statuses = ['todos', 'recibido', 'diagnosticado', 'en_progreso', 'esperando_repuesto', 'completado', 'entregado'];

  useEffect(() => {
    loadData();
    if (location.state?.addNew) setModalOpen(true);
  }, [location.state]);

  const loadData = async () => {
    try {
      const [r, c] = await Promise.all([getDocuments('repairs'), getDocuments('clients')]);
      setRepairs(r);
      setClients(c);
    } catch (e) {
      console.error('Error cargando reparaciones', e);
      toast.error('Error', 'No se pudieron cargar las reparaciones');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.clientId || !form.problemDescription) { toast.warning('Cliente y problema obligatorios'); return; }
    const ticket = `REP-${String(repairs.length + 1).padStart(5, '0')}`;
    await addDocument('repairs', {
      ...form, ticketNumber: ticket, status: 'recibido', priority: 'media',
      diagnosticCost: 0, laborCost: 0, partsCost: 0, totalCost: 0, paid: false,
      entryDate: new Date().toISOString(), parts: []
    });
    setModalOpen(false);
    setForm({ clientId: '', deviceType: 'laptop', brand: '', model: '', problemDescription: '' });
    toast.success('Reparacion creada', ticket);
    loadData();
  };

  const handleDelete = async (id, ticket) => {
    try {
      await deleteDocument('repairs', id);
      toast.info('Eliminada', ticket);
      loadData();
    } catch { toast.error('Error', 'No se pudo eliminar'); }
  };

  const filtered = repairs.filter(r => {
    const matchSearch = r.ticketNumber?.toLowerCase().includes(search.toLowerCase()) ||
      r.brand?.toLowerCase().includes(search.toLowerCase()) ||
      r.problemDescription?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filter === 'todos' || r.status === filter;
    return matchSearch && matchStatus;
  });

  return (
    <>
      <input className="search-bar" placeholder="Buscar por ticket, marca o problema..." value={search} onChange={e => setSearch(e.target.value)} />
      
      <div className="filter-row">
        {statuses.map(s => (
          <button key={s} className={`filter-chip ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
            {s === 'todos' ? 'Todos' : s.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <SkeletonList count={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="🔧"
          title={search || filter !== 'todos' ? 'Sin resultados' : 'No hay reparaciones'}
          subtext="Registra la primera reparacion del dia"
          actionLabel="Nueva reparacion"
          onAction={() => setModalOpen(true)}
        />
      ) : filtered.map(r => (
        <div key={r.id} className="repair-card" onClick={() => navigate(`/repairs/${r.id}`)} onContextMenu={() => handleDelete(r.id, r.ticketNumber)}>
          <div className="repair-header">
            <span className="repair-ticket">{r.ticketNumber}</span>
            <span className={`badge badge-${r.status}`}>{r.status}</span>
          </div>
          <div className="repair-info">
            <span className="repair-device">{r.brand} {r.model}</span>
            <span>{r.deviceType === 'laptop' ? '💻' : '🖥️'}</span>
          </div>
          <div className="repair-problem">{r.problemDescription}</div>
          <div className="repair-footer">
            <span className="repair-cost">${r.totalCost || 0}</span>
            <span className="repair-date">{r.entryDate ? new Date(r.entryDate).toLocaleDateString() : ''}</span>
          </div>
        </div>
      ))}

      <button className="fab" onClick={() => setModalOpen(true)}>+</button>

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Nueva Reparacion</h2>
            <form onSubmit={handleAdd}>
              <label className="form-group"><span style={{fontSize:14,fontWeight:600}}>Cliente *</span></label>
              <div className="chip-row">
                {clients.map(c => (
                  <button key={c.id} type="button" className={`chip ${form.clientId === c.id ? 'active' : ''}`}
                    onClick={() => setForm({...form, clientId: c.id})}>{c.name}</button>
                ))}
              </div>

              <label style={{fontSize:14,fontWeight:600,display:'block',marginBottom:8}}>Tipo de Dispositivo</label>
              <div className="type-selector">
                {[{v:'laptop',i:'💻',l:'Laptop'},{v:'pc',i:'🖥️',l:'PC'},{v:'desktop',i:'🖥️',l:'Desktop'}].map(t => (
                  <div key={t.v} className={`type-option ${form.deviceType === t.v ? 'active' : ''}`}
                    onClick={() => setForm({...form, deviceType: t.v})}>
                    <div className="icon">{t.i}</div>
                    <div className="label">{t.l}</div>
                  </div>
                ))}
              </div>

              <div className="form-group">
                <input className="form-input" placeholder="Marca (Dell, HP, Lenovo)" value={form.brand} onChange={e => setForm({...form, brand: e.target.value})} />
              </div>
              <div className="form-group">
                <input className="form-input" placeholder="Modelo" value={form.model} onChange={e => setForm({...form, model: e.target.value})} />
              </div>
              <div className="form-group">
                <textarea className="form-input" placeholder="Descripcion del problema *" value={form.problemDescription} onChange={e => setForm({...form, problemDescription: e.target.value})} />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Crear</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
