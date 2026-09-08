import React, { useState, useEffect } from 'react';
import { getStoreSettings, saveStoreSettings } from '../services/storeSettingsService';
import { toast } from '../components/Toast';

export default function StoreSettings() {
  const [form, setForm] = useState({ name: '', whatsapp: '', phone: '', tagline: '', address: '', hours: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadSettings(); }, []);

  const loadSettings = async () => {
    const s = await getStoreSettings();
    setForm({
      name: s.name || '',
      whatsapp: s.whatsapp || '',
      phone: s.phone || '',
      tagline: s.tagline || '',
      address: s.address || '',
      hours: s.hours || ''
    });
    setLoading(false);
  };

  const handleSave = async () => {
    if (!form.name || !form.whatsapp) {
      toast.warning('Nombre y WhatsApp obligatorios');
      return;
    }
    setSaving(true);
    try {
      await saveStoreSettings(form);
      toast.success('Ajustes guardados');
    } catch (e) {
      console.error(e);
      toast.error('Error', 'No se pudieron guardar los ajustes');
    }
    setSaving(false);
  };

  return (
    <>
      <h3 className="section-title mb-15">Ajustes de la Tienda</h3>
      {loading ? (
        <div className="empty-state"><div className="empty-icon">⏳</div></div>
      ) : (
        <>
          <div className="hero-banner mb-20">
            <div className="hero-title">{form.name || 'SoporteCerp'}</div>
            <div className="hero-text">{form.tagline || 'Reparacion de PC y laptops'}</div>
            {form.hours && <span className="hero-badge">🕒 {form.hours}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Nombre del negocio *</label>
            <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="SoporteCerp" />
          </div>

          <div className="form-group">
            <label className="form-label">WhatsApp (solo numeros) *</label>
            <input className="form-input" value={form.whatsapp} onChange={e => setForm({ ...form, whatsapp: e.target.value })} placeholder="50760001234" inputMode="numeric" />
            <p className="edit-hint" style={{ textAlign: 'left', marginTop: 6 }}>Este numero recibe las consultas de los clientes.</p>
          </div>

          <div className="form-group">
            <label className="form-label">Telefono del taller</label>
            <input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="6000-1234" />
          </div>

          <div className="form-group">
            <label className="form-label">Frase corta</label>
            <input className="form-input" value={form.tagline} onChange={e => setForm({ ...form, tagline: e.target.value })} placeholder="Reparacion de PC y laptops" />
          </div>

          <div className="form-group">
            <label className="form-label">Direccion del taller</label>
            <input className="form-input" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Ciudad / calle" />
          </div>

          <div className="form-group">
            <label className="form-label">Horario de atencion</label>
            <input className="form-input" value={form.hours} onChange={e => setForm({ ...form, hours: e.target.value })} placeholder="Lun a Sab 9am - 6pm" />
          </div>

          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Guardando...' : 'Guardar ajustes'}
          </button>
        </>
      )}
    </>
  );
}