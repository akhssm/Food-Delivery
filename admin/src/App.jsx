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
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem('tomato_admin_token') || '');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [adminProfile, setAdminProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('tomato_admin_profile');
      return saved ? { ...DEFAULT_ADMIN_PROFILE, ...JSON.parse(saved) } : DEFAULT_ADMIN_PROFILE;
    } catch {
      return DEFAULT_ADMIN_PROFILE;
    }
  });

  const handleSessionExpired = useCallback(() => {
    localStorage.removeItem('tomato_admin_token');
    setAdminToken('');
    toast.error('Admin session expired. Please sign in again.');
  }, []);

  const refreshCounts = useCallback(async () => {
    if (!adminToken) return;
    try {
      const [ordersRes, ticketsRes] = await Promise.allSettled([
        axios.get(`${url}/api/order/list`, { headers: { token: adminToken } }),
        axios.get(`${url}/api/contact/list`, { headers: { token: adminToken } })
      ]);

      const rejectedAuth = [ordersRes, ticketsRes].some(
        (res) =>
          res.status === 'rejected' &&
          (res.reason?.response?.status === 401 || res.reason?.response?.status === 403)
      );
      if (rejectedAuth) {
        handleSessionExpired();
        return;
      }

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
  }, [url, adminToken, handleSessionExpired]);

  useEffect(() => {
    if (adminToken) {
      refreshCounts();
    }
  }, [refreshCounts, adminToken]);

  const handleUpdateProfile = (nextProfile) => {
    setAdminProfile(nextProfile);
    localStorage.setItem('tomato_admin_profile', JSON.stringify(nextProfile));
  };

  const handleLogout = () => {
    localStorage.removeItem('tomato_admin_token');
    setAdminToken('');
    setLoginError('');
    toast.info('Signed out of Admin Panel');
  };

  const handleAdminSignIn = async (e) => {
    e.preventDefault();
    setLoginError('');
    setSigningIn(true);
    try {
      const res = await axios.post(`${url}/api/user/admin-login`, {
        email: loginForm.email.trim(),
        password: loginForm.password
      });
      if (res.data?.success && res.data.token) {
        localStorage.setItem('tomato_admin_token', res.data.token);
        setAdminToken(res.data.token);
        setLoginForm({ email: '', password: '' });
        if (res.data.admin) {
          const updatedProfile = {
            ...adminProfile,
            name: adminProfile.name || res.data.admin.name,
            email: res.data.admin.email || adminProfile.email
          };
          setAdminProfile(updatedProfile);
          localStorage.setItem('tomato_admin_profile', JSON.stringify(updatedProfile));
        }
        toast.success('Welcome back to Tomato Admin!');
      } else {
        setLoginError(res.data?.message || 'Invalid admin credentials');
      }
    } catch {
      setLoginError('Unable to reach backend server. Please try again.');
    } finally {
      setSigningIn(false);
    }
  };

  if (!adminToken) {
    return (
      <div className="admin-logged-out-screen">
        <ToastContainer position="top-right" autoClose={2500} />
        <form className="admin-login-card" onSubmit={handleAdminSignIn}>
          <img src={assets.logo} alt="Tomato" className="admin-login-logo" />
          <span className="admin-role-pill">Admin Console</span>
          <h1>Admin Sign In</h1>
          <p>Sign in with your administrator credentials to manage live orders, the menu catalog, and support tickets.</p>

          {loginError && <div className="admin-login-error">{loginError}</div>}

          <div className="admin-login-fields">
            <label>
              <span>Admin Email</span>
              <input
                type="email"
                required
                value={loginForm.email}
                onChange={(e) => setLoginForm((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="admin@tomato.com"
                autoComplete="email"
              />
            </label>
            <label>
              <span>Password</span>
              <div className="admin-password-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
                  placeholder="Enter admin password"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="admin-pass-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>
          </div>

          <button type="submit" className="admin-primary-btn" disabled={signingIn}>
            {signingIn ? 'Signing In...' : 'Sign In to Admin Console →'}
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
            <Route
              path="/"
              element={
                <Dashboard
                  url={url}
                  adminToken={adminToken}
                  onRefreshCounts={refreshCounts}
                  onUnauthorized={handleSessionExpired}
                />
              }
            />
            <Route
              path="/orders"
              element={
                <Orders
                  url={url}
                  adminToken={adminToken}
                  onRefreshCounts={refreshCounts}
                  onUnauthorized={handleSessionExpired}
                />
              }
            />
            <Route
              path="/list"
              element={
                <List
                  url={url}
                  adminToken={adminToken}
                  onUnauthorized={handleSessionExpired}
                />
              }
            />
            <Route
              path="/add"
              element={
                <Add
                  url={url}
                  adminToken={adminToken}
                  onUnauthorized={handleSessionExpired}
                />
              }
            />
            <Route
              path="/tickets"
              element={
                <Tickets
                  url={url}
                  adminToken={adminToken}
                  onRefreshCounts={refreshCounts}
                  onUnauthorized={handleSessionExpired}
                />
              }
            />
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
