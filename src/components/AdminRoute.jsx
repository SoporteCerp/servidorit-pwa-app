import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { auth } from '../services/firebase';
import { getUserRole } from '../services/authService';

export default function AdminRoute({ children }) {
  const [role, setRole] = useState(null);

  useEffect(() => {
    getUserRole(auth.currentUser?.uid).then(setRole).catch(() => setRole('tec'));
  }, []);

  if (role === null) return <div className="empty-state"><div className="empty-icon">⏳</div></div>;
  if (role !== 'admin') return <Navigate to="/" replace />;

  return children;
}