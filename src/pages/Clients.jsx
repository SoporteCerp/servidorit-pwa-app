import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getDocuments, addDocument, deleteDocument } from '../services/firestoreService';
import { toast } from '../components/Toast';
import { SkeletonList } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';

export default function Clients() {
  const navigate = useNavigate();
  const location = useLocation();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '' });

  useEffect(() => {
    loadClients();
    if (location.state?.addNew) setModalOpen(true);
  }, [location.state]);

  const loadClients = async () => {
    try {
      const data = await getDocuments('clients', [], 'name', 'asc');
      setClients(data);
    } catch (e) {
      console.error('Error cargando clientes', e);
      toast.error('Error', 'No se pudieron cargar los clientes');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone) { toast.warning('Nombre y telefono obligatorios'); return; }
    await addDocument('clients', { ...form, totalRepairs: 0, totalSpent: 0 });
    setModalOpen(false);
    setForm({ name: '', phone: '', email: '', address: '' });
    toast.success('Cliente creado', form.name);
    loadClients();
  };

  const handleDelete = async (id, name) => {
    try {
      await deleteDocument('clients', id);
      toast.info('Eliminado', name);
      loadClients();
    } catch { toast.error('Error', 'No se pudo eliminar'); }
  };

  const filtered = clients.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  );

  return (
    <>
      <input className="search-bar" placeholder="Buscar por nombre o telefono..." value={search} onChange={e => setSearch(e.target.value)} />

      {loading ? (
        <SkeletonList count={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="👥"
          title={search ? 'Sin resultados' : 'No hay clientes'}
          subtext="Agrega tu primer cliente para empezar a registrar reparaciones"
          actionLabel="Nuevo cliente"
          onAction={() => setModalOpen(true)}
        />
      ) : filtered.map(c => (
        <div key={c.id} className="list-item" onClick={() => navigate(`/clients/${c.id}`)} onContextMenu={() => handleDelete(c.id, c.name)}>
          <div className="avatar">{c.name?.charAt(0).toUpperCase()}</div>
          <div className="list-info">
            <div className="list-name">{c.name}</div>
            <div className="list-detail">📱 {c.phone}</div>
            {c.email && <div className="list-detail">📧 {c.email}</div>}
          </div>
          <span className="list-arrow">›</span>
        </div>
      ))}

      <button className="fab" onClick={() => setModalOpen(true)}>+</button>

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Nuevo Cliente</h2>
            <form onSubmit={handleAdd}>
              <div className="form-group">
                <input className="form-input" placeholder="Nombre *" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
              </div>
              <div className="form-group">
                <input className="form-input" placeholder="Telefono *" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
              </div>
              <div className="form-group">
                <input className="form-input" placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
              </div>
              <div className="form-group">
                <input className="form-input" placeholder="Direccion" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
