import React, { useEffect, useMemo, useState } from 'react';
import './Dashboard.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const Dashboard = ({ url, adminToken, onRefreshCounts, onUnauthorized }) => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [foods, setFoods] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOverview = async () => {
    try {
      const [ordersRes, foodsRes, ticketsRes] = await Promise.allSettled([
        axios.get(`${url}/api/order/list`, { headers: { token: adminToken } }),
        axios.get(`${url}/api/food/list`),
        axios.get(`${url}/api/contact/list`, { headers: { token: adminToken } })
      ]);

      const rejectedAuth = [ordersRes, ticketsRes].some(
        (res) =>
          res.status === 'rejected' &&
          (res.reason?.response?.status === 401 || res.reason?.response?.status === 403)
      );
      if (rejectedAuth && onUnauthorized) {
        onUnauthorized();
        return;
      }

      if (ordersRes.status === 'fulfilled' && ordersRes.value.data?.success) {
        setOrders([...(ordersRes.value.data.data || [])].reverse());
      }
      if (foodsRes.status === 'fulfilled' && foodsRes.value.data?.success) {
        setFoods(foodsRes.value.data.data || []);
      }
      if (ticketsRes.status === 'fulfilled' && ticketsRes.value.data?.success) {
        setTickets(ticketsRes.value.data.data || []);
      }
    } catch {
      toast.error('Failed to load dashboard overview');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, [url]);

  const metrics = useMemo(() => {
    const revenue = orders.reduce((sum, o) => sum + Number(o.amount || 0), 0);
    const activeOrders = orders.filter(
      (o) => !(o.status || '').toLowerCase().includes('delivered')
    );
    const categoriesCount = new Set(foods.map((f) => f.category)).size;
    const openTickets = tickets.filter((t) => t.status !== 'Resolved').length;
    return {
      revenue,
      totalOrders: orders.length,
      activeCount: activeOrders.length,
      totalDishes: foods.length,
      categoriesCount,
      openTickets
    };
  }, [orders, foods, tickets]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      const res = await axios.post(
        `${url}/api/order/status`,
        { orderId, status: nextStatus },
        { headers: { token: adminToken } }
      );
      if (res.data?.success) {
        toast.success(`Order updated to "${nextStatus}"`);
        await fetchOverview();
        if (onRefreshCounts) onRefreshCounts();
      } else {
        toast.error(res.data?.message || 'Could not update order status');
      }
    } catch (err) {
      if ((err?.response?.status === 401 || err?.response?.status === 403) && onUnauthorized) {
        onUnauthorized();
        return;
      }
      toast.error('Network error updating order');
    }
  };

  return (
    <div className="admin-dashboard">
      {/* Default Overview Hero Banner */}
      <section className="dash-hero-card">
        <div className="dash-hero-copy">
          <span className="dash-hero-badge">Default Overview • Kitchen Operations</span>
          <h1>Tomato Admin Dashboard</h1>
          <p>
            Monitor live orders, revenue, {metrics.totalDishes || 256}-item menu catalog, and customer support tickets from one screen.
          </p>
        </div>

        <div className="dash-hero-actions">
          <button type="button" className="dash-btn-white" onClick={() => navigate('/add')}>
            + Add Dish
          </button>
          <button type="button" className="dash-btn-outline" onClick={() => navigate('/orders')}>
            Manage Orders →
          </button>
        </div>
      </section>

      {/* 4 KPI Summary Cards */}
      <section className="dash-kpi-grid">
        <div className="dash-kpi-card">
          <span className="dash-kpi-label">Total Revenue</span>
          <strong className="dash-kpi-val tomato">${metrics.revenue.toFixed(2)}</strong>
          <span className="dash-kpi-sub green">Across {metrics.totalOrders} orders</span>
        </div>

        <div className="dash-kpi-card">
          <span className="dash-kpi-label">Active Orders</span>
          <strong className="dash-kpi-val">{metrics.activeCount} Pending</strong>
          <span className="dash-kpi-sub">{metrics.totalOrders} total placed</span>
        </div>

        <div className="dash-kpi-card">
          <span className="dash-kpi-label">Menu Catalog</span>
          <strong className="dash-kpi-val">{metrics.totalDishes} Dishes</strong>
          <span className="dash-kpi-sub">{metrics.categoriesCount} cuisines active</span>
        </div>

        <div className="dash-kpi-card">
          <span className="dash-kpi-label">Support Tickets</span>
          <strong className="dash-kpi-val tomato">{metrics.openTickets} Open</strong>
          <button type="button" className="dash-kpi-link" onClick={() => navigate('/tickets')}>
            Review tickets →
          </button>
        </div>
      </section>

      {/* Main Two-Column Operations */}
      <div className="dash-two-col">
        <section className="dash-panel">
          <div className="dash-panel-head">
            <div>
              <h2>Recent Orders Queue</h2>
              <p>Update kitchen or delivery status directly from the dashboard</p>
            </div>
            <button type="button" className="dash-link-btn" onClick={() => navigate('/orders')}>
              All Orders →
            </button>
          </div>

          {loading ? (
            <p className="dash-empty-text">Loading recent orders...</p>
          ) : orders.length === 0 ? (
            <p className="dash-empty-text">No customer orders placed yet.</p>
          ) : (
            <div className="dash-orders-list">
              {orders.slice(0, 5).map((o) => {
                const shortId = `#${String(o._id || '').slice(-6).toUpperCase()}`;
                const customerName = [o.address?.firstName, o.address?.lastName]
                  .filter(Boolean)
                  .join(' ') || 'Customer';
                return (
                  <div key={o._id} className="dash-order-row">
                    <div className="dash-order-info">
                      <div className="dash-order-top">
                        <strong>{shortId}</strong>
                        <span>{customerName}</span>
                        <strong className="tomato">${Number(o.amount || 0).toFixed(2)}</strong>
                      </div>
                      <p>
                        {(o.items || []).map((i) => `${i.name} × ${i.quantity}`).join(', ')}
                      </p>
                    </div>

                    <select
                      value={o.status || 'Food Processing'}
                      onChange={(e) => handleStatusChange(o._id, e.target.value)}
                      className="dash-status-select"
                    >
                      <option value="Food Processing">Food Processing</option>
                      <option value="Out for delivery">Out for delivery</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="dash-panel">
          <div className="dash-panel-head">
            <div>
              <h2>Quick Management</h2>
              <p>Jump straight to any kitchen or catalog workflow</p>
            </div>
          </div>

          <div className="dash-shortcuts">
            <button type="button" className="dash-shortcut-btn" onClick={() => navigate('/add')}>
              <span>+ Add New Dish with Veg/Flavour</span>
              <span className="arrow">→</span>
            </button>
            <button type="button" className="dash-shortcut-btn" onClick={() => navigate('/list')}>
              <span>Search &amp; Edit {metrics.totalDishes || 256} Menu Dishes</span>
              <span className="arrow">→</span>
            </button>
            <button type="button" className="dash-shortcut-btn" onClick={() => navigate('/orders')}>
              <span>Track &amp; Update Customer Orders</span>
              <span className="arrow">→</span>
            </button>
            <button type="button" className="dash-shortcut-btn" onClick={() => navigate('/tickets')}>
              <span>Resolve Customer Support Tickets</span>
              <span className="arrow">→</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
