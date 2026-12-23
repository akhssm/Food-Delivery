import React, { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar/Navbar';
import Sidebar from './components/Sidebar/Sidebar';
import { Navigate, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard/Dashboard';
import Add from './pages/Add/Add';
import List from './pages/List/List';
import Orders from './pages/Orders/Orders';
import Tickets from './pages/Tickets/Tickets';
import Profile from './pages/Profile/Profile';
import { assets } from './assets/assets';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const DEFAULT_ADMIN_PROFILE = {
  name: 'Tomato Admin',
  email: 'admin@tomato.com',
  phone: '+91-123-456-7890',
  kitchenName: 'Tomato Fresh Kitchens, Hyderabad',
  hours: 'Daily • 7:00 AM – 11:30 PM',
  profileImage: ''
};

const App = () => {
  const url = import.meta.env.VITE_BACKEND_URL || 'https://food-delivery-backend-7ntt.onrender.com';
  const [counts, setCounts] = useState({ pendingOrders: 0, openTickets: 0 });
  const [signedOut, setSignedOut] = useState(() => localStorage.getItem('tomato_admin_signed_out') === 'true');
  const [adminProfile, setAdminProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('tomato_admin_profile');
      return saved ? { ...DEFAULT_ADMIN_PROFILE, ...JSON.parse(saved) } : DEFAULT_ADMIN_PROFILE;
    } catch {
      return DEFAULT_ADMIN_PROFILE;
    }
  });

  const refreshCounts = useCallback(async () => {
    try {
      const [ordersRes, ticketsRes] = await Promise.allSettled([
        axios.get(`${url}/api/order/list`),
        axios.get(`${url}/api/contact/list`)
      ]);

      let pendingOrders = 0;
      let openTickets = 0;

      if (ordersRes.status === 'fulfilled' && ordersRes.value.data?.success) {
        pendingOrders = (ordersRes.value.data.data || []).filter(
          (o) => !(o.status || '').toLowerCase().includes('delivered')
        ).length;
      }

      if (ticketsRes.status === 'fulfilled' && ticketsRes.value.data?.success) {
        openTickets = (ticketsRes.value.data.data || []).filter(
          (t) => t.status !== 'Resolved'
        ).length;
      }

      setCounts({ pendingOrders, openTickets });
    } catch {
      // Keep counts non-blocking
    }
  }, [url]);

  useEffect(() => {
    if (!signedOut) {
      refreshCounts();
    }
  }, [refreshCounts, signedOut]);

  const handleUpdateProfile = (nextProfile) => {
    setAdminProfile(nextProfile);
    localStorage.setItem('tomato_admin_profile', JSON.stringify(nextProfile));
  };

  const handleLogout = () => {
    localStorage.setItem('tomato_admin_signed_out', 'true');
    setSignedOut(true);
    toast.info('Signed out of Admin Panel');
  };

  const handleSignBackIn = (e) => {
    e.preventDefault();
    localStorage.removeItem('tomato_admin_signed_out');
    setSignedOut(false);
    toast.success('Welcome back to Tomato Admin!');
  };

  if (signedOut) {
    return (
      <div className="admin-logged-out-screen">
        <ToastContainer position="top-right" autoClose={2500} />
        <form className="admin-login-card" onSubmit={handleSignBackIn}>
          <img src={assets.logo} alt="Tomato" className="admin-login-logo" />
          <span className="admin-role-pill">Admin Console</span>
          <h1>Signed Out</h1>
          <p>Sign back in to manage live kitchen orders, the 256-dish catalog, and customer support tickets.</p>
          <button type="submit" className="admin-primary-btn">
            Sign In to Admin Console →
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <ToastContainer position="top-right" autoClose={2800} />
      <Navbar adminProfile={adminProfile} onLogout={handleLogout} />
      <div className="admin-shell">
        <Sidebar pendingOrders={counts.pendingOrders} openTickets={counts.openTickets} />
        <main className="admin-main">
          <Routes>
            <Route path="/" element={<Dashboard url={url} onRefreshCounts={refreshCounts} />} />
            <Route path="/orders" element={<Orders url={url} onRefreshCounts={refreshCounts} />} />
            <Route path="/list" element={<List url={url} />} />
            <Route path="/add" element={<Add url={url} />} />
            <Route path="/tickets" element={<Tickets url={url} onRefreshCounts={refreshCounts} />} />
            <Route
              path="/profile"
              element={
                <Profile
                  adminProfile={adminProfile}
                  onUpdateProfile={handleUpdateProfile}
                  onLogout={handleLogout}
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default App;
