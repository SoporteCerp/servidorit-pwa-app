import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDocuments } from '../services/firestoreService';

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => { loadNotifications(); }, []);

  const loadNotifications = async () => {
    try {
      const [repairs, inventory] = await Promise.all([getDocuments('repairs'), getDocuments('inventory')]);
      const list = [];

    repairs.forEach(r => {
      if (['recibido', 'diagnosticado', 'en_progreso'].includes(r.status)) {
        const days = Math.ceil((Date.now() - new Date(r.entryDate)) / 86400000);
        if (days > 3) {
          list.push({ id: `d-${r.id}`, type: 'delay', title: 'Reparacion pendiente', message: `${r.ticketNumber} lleva ${days} dias`, priority: days > 7 ? 'high' : 'medium', repairId: r.id });
        }
      }
    });

    inventory.forEach(i => {
      if (i.quantity <= i.minStock) {
        list.push({ id: `s-${i.id}`, type: 'stock', title: 'Stock bajo', message: `${i.name}: ${i.quantity} unidades`, priority: i.quantity === 0 ? 'urgent' : 'medium' });
      }
    });

    repairs.filter(r => r.status === 'completado').forEach(r => {
      list.push({ id: `r-${r.id}`, type: 'ready', title: 'Lista para entregar', message: `${r.ticketNumber} esta lista`, priority: 'low', repairId: r.id });
    });

    list.sort((a, b) => { const o = { urgent: 0, high: 1, medium: 2, low: 3 }; return (o[a.priority] || 3) - (o[b.priority] || 3); });
      setNotifications(list);
    } catch (e) {
      console.error('Error cargando notificaciones', e);
    }
  };

  const icons = { urgent: '🚨', high: '⚠️', medium: 'ℹ️', low: '✅' };

  return (
    <div style={{paddingTop:10}}>
      {notifications.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">🔔</div><div className="empty-text">No hay notificaciones</div><div className="empty-subtext">Todo esta al dia</div></div>
      ) : notifications.map(n => (
        <div key={n.id} className={`notif-card ${n.priority}`} onClick={() => n.repairId && navigate(`/repairs/${n.repairId}`)}>
          <div className="notif-icon">{icons[n.priority]}</div>
          <div className="notif-content">
            <div className="notif-title">{n.title}</div>
            <div className="notif-message">{n.message}</div>
          </div>
          <span className={`notif-priority ${n.priority}`}>{n.priority}</span>
        </div>
      ))}
    </div>
  );
}
