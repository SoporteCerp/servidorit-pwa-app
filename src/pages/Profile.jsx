import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../services/firebase';
import { logoutUser, getUserRole } from '../services/authService';
import { getDocument, updateDocument, setDocument } from '../services/firestoreService';
import { toast } from '../components/Toast';
import { updateProfile } from 'firebase/auth';

export default function Profile() {
  const navigate = useNavigate();
  const user = auth.currentUser;
  const [name, setName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [userId, setUserId] = useState(null);
  const [role, setRole] = useState('tec');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [darkMode, setDarkMode] = useState(localStorage.getItem('servidorit_dark') === 'true');

  useEffect(() => { loadProfile(); }, []);

  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode);
    localStorage.setItem('servidorit_dark', darkMode);
  }, [darkMode]);

  const loadProfile = async () => {
    try {
      const u = await getDocument('users', user.uid);
      if (u) {
        setUserId(u.id);
        setRole(u.role || 'admin');
        if (u.name) setName(u.name);
        if (u.phone) setPhone(u.phone);
        if (u.address) setAddress(u.address);
      } else {
        const r = await getUserRole(user.uid);
        setRole(r);
      }
    } catch (e) { console.error('Error al cargar perfil', e); }
  };

  const handleSave = async () => {
    if (!name) { toast.warning('Nombre requerido'); return; }
    setSaving(true);
    try {
      if (userId) {
        await updateDocument('users', userId, { name, phone, address });
      } else {
        await setDocument('users', user.uid, { uid: user.uid, email: user.email || '', name, phone, address, role: role || 'admin' });
        setUserId(user.uid);
      }
      try {
        if (user.displayName !== name) await updateProfile(user, { displayName: name });
      } catch (e) { console.warn('No se pudo actualizar el nombre', e); }
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      toast.success('Perfil actualizado');
    } catch (e) {
      console.error('Error al guardar perfil', e);
      toast.error('Error', 'No se pudo guardar el perfil');
    }
    setSaving(false);
  };

  const handleLogout = async () => { await logoutUser(); navigate('/login'); };

  return (
    <div className="profile-page">
      <h3 className="section-title mb-15">Mi Perfil</h3>

      <div className="profile-card">
        <div className="profile-avatar">{name ? name.charAt(0).toUpperCase() : '?'}</div>
        <div className="profile-email">{user?.email}</div>
        <div className="profile-role">{role === 'admin' ? '👑 Administrador' : '🔧 Tecnico'}</div>
      </div>

      <div className="card" style={{ marginBottom: 15 }}>
        <div className="switch-row">
          <span className="switch-label">🍀 Ajustes de la Tienda</span>
          <button className="btn-link" onClick={() => navigate('/settings')}>{'›'}</button>
        </div>
      </div>

      {role === 'admin' && (
        <div className="card" style={{ marginBottom: 15, borderColor: 'var(--primary)', borderWidth: 1 }}>
          <div className="switch-row">
            <span className="switch-label">👑 Panel Premium</span>
            <button className="btn-link" onClick={() => navigate('/panel')}>{'›'}</button>
          </div>
        </div>
      )}

      <div className="form-group">
        <label className="form-label" htmlFor="profile-name">Nombre</label>
        <input id="profile-name" className="form-input" value={name} onChange={e => setName(e.target.value)} />
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="profile-phone">Telefono</label>
        <input id="profile-phone" className="form-input" placeholder="6000-1234" value={phone} onChange={e => setPhone(e.target.value)} />
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="profile-address">Direccion</label>
        <input id="profile-address" className="form-input" placeholder="Direccion del taller" value={address} onChange={e => setAddress(e.target.value)} />
      </div>

      {saved && <p style={{ color: 'var(--success)', textAlign: 'center', marginBottom: 10 }}>✅ Guardado</p>}

      <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ width: '100%' }}>
        {saving ? 'Guardando...' : 'Guardar cambios'}
      </button>

      <div className="card" style={{ marginTop: 15 }}>
        <div className="switch-row">
          <span className="switch-label">🌙 Modo oscuro</span>
          <div className={`toggle ${darkMode ? 'on' : ''}`} onClick={() => setDarkMode(!darkMode)}>
            <div className="toggle-dot" />
          </div>
        </div>
      </div>

      <button className="btn btn-outline" onClick={handleLogout} style={{ width: '100%', marginTop: 15 }}>
        🚪 Cerrar sesion
      </button>
    </div>
  );
}