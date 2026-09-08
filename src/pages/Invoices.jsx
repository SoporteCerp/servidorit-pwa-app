import React, { useState, useEffect } from 'react';
import { getDocuments, updateDocument, deleteDocument } from '../services/firestoreService';
import { toast } from '../components/Toast';
import { SkeletonList } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('todos');
  const [paymentModal, setPaymentModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [amount, setAmount] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const data = await getDocuments('invoices', [], 'createdAt', 'desc');
      setInvoices(data);
    } catch (e) {
      console.error('Error cargando facturas', e);
      toast.error('Error', 'No se pudieron cargar las facturas');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!amount || parseFloat(amount) <= 0) { toast.warning('Monto invalido'); return; }
    const a = parseFloat(amount);
    const newPaid = (selected.amountPaid || 0) + a;
    await updateDocument('invoices', selected.id, {
      amountPaid: newPaid,
      paymentStatus: newPaid >= selected.total ? 'pagado' : 'parcial'
    });
    setPaymentModal(false);
    setSelected(null);
    setAmount('');
    toast.success('Pago registrado', '$' + a.toFixed(2));
    loadData();
  };

  const handleDelete = async (id, number) => {
    try {
      await deleteDocument('invoices', id);
      toast.info('Eliminada', number);
      loadData();
    } catch { toast.error('Error', 'No se pudo eliminar'); }
  };

  const statusColor = { pendiente: '#F59E0B', parcial: '#3B82F6', pagado: '#10B981' };

  const filtered = invoices.filter(inv => {
    const matchSearch = inv.invoiceNumber?.toLowerCase().includes(search.toLowerCase()) || inv.ticketNumber?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filter === 'todos' || inv.paymentStatus === filter;
    return matchSearch && matchStatus;
  });

  return (
    <>
      <input className="search-bar" placeholder="Buscar por numero o reparacion..." value={search} onChange={e => setSearch(e.target.value)} />

      <div className="filter-row">
        {['todos', 'pendiente', 'parcial', 'pagado'].map(s => (
          <button key={s} className={`filter-chip ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
            {s === 'todos' ? 'Todos' : s}
          </button>
        ))}
      </div>

      {loading ? (
        <SkeletonList count={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="📄"
          title={search || filter !== 'todos' ? 'Sin resultados' : 'No hay facturas'}
          subtext="Las facturas aparecen aqui cuando se entregan las reparaciones"
        />
      ) : filtered.map(inv => (
        <div key={inv.id} className="invoice-card" onContextMenu={() => handleDelete(inv.id, inv.invoiceNumber)}>
          <div className="invoice-header">
            <span className="invoice-number">{inv.invoiceNumber}</span>
            <span className="badge" style={{background: statusColor[inv.paymentStatus]}}>{inv.paymentStatus}</span>
          </div>
          <div className="invoice-info">
            <span>Reparacion: {inv.ticketNumber}</span>
            <span>{inv.issueDate ? new Date(inv.issueDate).toLocaleDateString() : ''}</span>
          </div>
          <div className="amount-row">
            <div className="amount-box">
              <div className="label">Total</div>
              <div className="value">${inv.total}</div>
            </div>
            <div className="amount-box">
              <div className="label">Pagado</div>
              <div className="value paid">${inv.amountPaid || 0}</div>
            </div>
            {inv.paymentStatus !== 'pagado' && (
              <button className="pay-btn" onClick={() => { setSelected(inv); setPaymentModal(true); }}>Cobrar</button>
            )}
          </div>
        </div>
      ))}

      {paymentModal && (
        <div className="modal-overlay" onClick={() => setPaymentModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Registrar Pago</h2>
            <p style={{textAlign:'center',color:'var(--gray-500)',marginBottom:15}}>
              Total: ${selected?.total} | Pagado: ${selected?.amountPaid || 0}
            </p>
            <div className="form-group">
              <input className="form-input" placeholder="Monto a pagar" type="number" value={amount} onChange={e => setAmount(e.target.value)} />
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setPaymentModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={handlePayment}>Registrar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
