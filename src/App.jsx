import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './services/firebase';
import Login from './pages/Login';
import Register from './pages/Register';
import Layout from './components/Layout';
import AdminRoute from './components/AdminRoute';
import AdminPanel from './pages/AdminPanel';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import ClientDetail from './pages/ClientDetail';
import Repairs from './pages/Repairs';
import RepairDetail from './pages/RepairDetail';
import Inventory from './pages/Inventory';
import Invoices from './pages/Invoices';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import StoreSettings from './pages/StoreSettings';
import ToastContainer from './components/Toast';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading) return <div className="empty-state"><div className="empty-icon">⏳</div></div>;

  return (
    <BrowserRouter>
      <Routes>
        {!user ? (
          <>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<Navigate to="/login" />} />
          </>
        ) : (
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/clients/:id" element={<ClientDetail />} />
            <Route path="/repairs" element={<Repairs />} />
            <Route path="/repairs/:id" element={<RepairDetail />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<StoreSettings />} />
            <Route path="/panel" element={<AdminRoute><AdminPanel /></AdminRoute>} />
            <Route path="*" element={<Navigate to="/" />} />
          </Route>
        )}
      </Routes>
      <ToastContainer />
    </BrowserRouter>
  );
}

export default App;
