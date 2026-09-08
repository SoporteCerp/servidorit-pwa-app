import React, { useState, useEffect } from 'react';
import { getDocuments, addDocument, updateDocument, deleteDocument } from '../services/firestoreService';
import { toast } from '../components/Toast';
import { SkeletonList } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';

const categories = [
  { value: 'todos', label: 'Todos' },
  { value: 'procesador', label: 'Procesador' },
  { value: 'ram', label: 'RAM' },
  { value: 'disco_duro', label: 'Disco Duro' },
  { value: 'ssd', label: 'SSD' },
  { value: 'placa_base', label: 'Placa Base' },
  { value: 'fuente', label: 'Fuente' },
  { value: 'tarjeta_grafica', label: 'Tarjeta Grafica' },
  { value: 'pantalla', label: 'Pantalla' },
  { value: 'otro', label: 'Otro' }
];

export default function Inventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('todos');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'otro', brand: '', quantity: '', minStock: '2', purchasePrice: '', salePrice: '', supplier: '' });

  useEffect(() => { loadItems(); }, []);

  const loadItems = async () => {
    try {
      const data = await getDocuments('inventory', [], 'name', 'asc');
      setItems(data);
    } catch (e) {
      console.error('Error cargando inventario', e);
      toast.error('Error', 'No se pudo cargar el inventario');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.purchasePrice || !form.salePrice) { toast.warning('Nombre y precios obligatorios'); return; }
    await addDocument('inventory', {
      ...form, quantity: parseInt(form.quantity) || 0, minStock: parseInt(form.minStock) || 2,
      purchasePrice: parseFloat(form.purchasePrice), salePrice: parseFloat(form.salePrice), active: true
    });
    setModalOpen(false);
    setForm({ name: '', category: 'otro', brand: '', quantity: '', minStock: '2', purchasePrice: '', salePrice: '', supplier: '' });
    toast.success('Repuesto agregado', form.name);
    loadItems();
  };

  const updateStock = async (item, type) => {
    const qty = type === 'add' ? item.quantity + 1 : item.quantity - 1;
    if (qty < 0) return;
    await updateDocument('inventory', item.id, { quantity: qty });
    loadItems();
  };

  const handleDelete = async (id, name) => {
    try {
      await deleteDocument('inventory', id);
      toast.info('Eliminado', name);
      loadItems();
    } catch { toast.error('Error', 'No se pudo eliminar'); }
  };

  const filtered = items.filter(i => {
    const matchSearch = i.name?.toLowerCase().includes(search.toLowerCase()) || i.brand?.toLowerCase().includes(search.toLowerCase());
    const matchCat = filter === 'todos' || i.category === filter;
    return matchSearch && matchCat;
  });

  return (
    <>
      <input className="search-bar" placeholder="Buscar repuesto..." value={search} onChange={e => setSearch(e.target.value)} />

      <div className="filter-row">
        {categories.map(c => (
          <button key={c.value} className={`filter-chip ${filter === c.value ? 'active' : ''}`} onClick={() => setFilter(c.value)}>{c.label}</button>
        ))}
      </div>

      {loading ? (
        <SkeletonList count={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="📦"
          title={search || filter !== 'todos' ? 'Sin resultados' : 'No hay repuestos'}
          subtext="Agrega repuestos para usarlos en las reparaciones"
          actionLabel="Nuevo repuesto"
          onAction={() => setModalOpen(true)}
        />
      ) : filtered.map(item => {
        const isLow = item.quantity <= item.minStock;
        return (
          <div key={item.id} className={`card ${isLow ? 'danger' : ''}`} style={isLow ? {borderLeft:'4px solid var(--danger)'} : {}} onContextMenu={() => handleDelete(item.id, item.name)}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
              <div>
                <div style={{fontWeight:600,fontSize:15}}>{item.name}</div>
                <div style={{fontSize:13,color:'var(--gray-500)'}}>{item.brand}</div>
              </div>
              <span style={{fontSize:12,color:'var(--gray-400)',textTransform:'capitalize'}}>{item.category?.replace('_',' ')}</span>
            </div>
            <div className="price-row">
              <div className="price-box"><div className="label">Compra</div><div className="value">${item.purchasePrice}</div></div>
              <div className="price-box"><div className="label">Venta</div><div className="value">${item.salePrice}</div></div>
            </div>
            <div className="stock-row">
              <div className="stock-controls">
                <button className="stock-btn" onClick={() => updateStock(item, 'subtract')}>-</button>
                <div className="stock-info">
                  <div className={`stock-number ${isLow ? 'low' : ''}`}>{item.quantity}</div>
                  <div style={{fontSize:12,color:'var(--gray-400)'}}>unidades</div>
                </div>
                <button className="stock-btn" onClick={() => updateStock(item, 'add')}>+</button>
              </div>
              {isLow && <span className="low-stock-badge">⚠️ Stock Bajo</span>}
            </div>
          </div>
        );
      })}

      <button className="fab" onClick={() => setModalOpen(true)}>+</button>

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Nuevo Repuesto</h2>
            <form onSubmit={handleAdd}>
              <div className="form-group"><input className="form-input" placeholder="Nombre *" value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
              <div className="chip-row">
                {categories.filter(c => c.value !== 'todos').map(c => (
                  <button key={c.value} type="button" className={`chip ${form.category === c.value ? 'active' : ''}`}
                    onClick={() => setForm({...form, category: c.value})}>{c.label}</button>
                ))}
              </div>
              <div className="form-group"><input className="form-input" placeholder="Marca" value={form.brand} onChange={e => setForm({...form, brand: e.target.value})} /></div>
              <div style={{display:'flex',gap:10}}>
                <div className="form-group" style={{flex:1}}><input className="form-input" placeholder="Cantidad" type="number" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} /></div>
                <div className="form-group" style={{flex:1}}><input className="form-input" placeholder="Stock Min." type="number" value={form.minStock} onChange={e => setForm({...form, minStock: e.target.value})} /></div>
              </div>
              <div style={{display:'flex',gap:10}}>
                <div className="form-group" style={{flex:1}}><input className="form-input" placeholder="P. Compra *" type="number" value={form.purchasePrice} onChange={e => setForm({...form, purchasePrice: e.target.value})} /></div>
                <div className="form-group" style={{flex:1}}><input className="form-input" placeholder="P. Venta *" type="number" value={form.salePrice} onChange={e => setForm({...form, salePrice: e.target.value})} /></div>
              </div>
              <div className="form-group"><input className="form-input" placeholder="Proveedor" value={form.supplier} onChange={e => setForm({...form, supplier: e.target.value})} /></div>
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
