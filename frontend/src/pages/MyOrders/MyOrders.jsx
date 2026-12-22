import React, { useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import './MyOrders.css';
import { StoreContext } from '../../context/storeContext';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { OrdersIcon } from '../../components/Icons/Icons';

const TRACK_STEPS = ['Food Processing', 'Out for delivery', 'Delivered'];

function getStepIndex(status) {
  const s = (status || '').toLowerCase();
  if (s.includes('delivered')) return 2;
  if (s.includes('out')) return 1;
  return 0;
}

function formatOrderDate(dateValue) {
  if (!dateValue) return 'Recent order';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return 'Recent order';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

const MyOrders = () => {
  const { url, token, addToCart } = useContext(StoreContext);
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterTab, setFilterTab] = useState('All'); // 'All' | 'Active' | 'Delivered'
  const [expandedId, setExpandedId] = useState(null);
  const [syncedAtMap, setSyncedAtMap] = useState({});
  const [reorderingId, setReorderingId] = useState(null);

  useLayoutEffect(() => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  const fetchOrders = async ({ silent = false, trackOrderId = null } = {}) => {
    if (!token) {
      setLoading(false);
      return;
    }
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await axios.post(`${url}/api/order/userorders`, {}, { headers: { token } });
      if (response.data?.success) {
        const newestFirst = [...(response.data.data || [])].reverse();
        setOrders(newestFirst);

        if (trackOrderId) {
          const stamp = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
          setSyncedAtMap((prev) => ({ ...prev, [trackOrderId]: `Synced at ${stamp}` }));
          setExpandedId(trackOrderId);
        } else if (!expandedId && newestFirst.length > 0) {
          const firstActive = newestFirst.find((o) => getStepIndex(o.status) < 2) || newestFirst[0];
          setExpandedId(firstActive._id);
        }
      }
    } catch {
      // Keep existing orders visible if transient network error occurs
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [token]);

  const stats = useMemo(() => {
    const total = orders.length;
    const delivered = orders.filter((o) => getStepIndex(o.status) === 2).length;
    const active = total - delivered;
    return { total, active, delivered };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const isDelivered = getStepIndex(o.status) === 2;
      if (filterTab === 'Active') return !isDelivered;
      if (filterTab === 'Delivered') return isDelivered;
      return true;
    });
  }, [orders, filterTab]);

  const handleReorder = async (order) => {
    const validItems = (order.items || []).filter((it) => it._id);
    if (validItems.length === 0) {
      navigate('/menu');
      return;
    }
    setReorderingId(order._id);
    try {
      for (const item of validItems) {
        const qty = Math.max(1, Number(item.quantity) || 1);
        for (let q = 0; q < qty; q += 1) {
          await addToCart(item._id);
        }
      }
      navigate('/cart');
    } finally {
      setReorderingId(null);
    }
  };

  return (
    <div className="my-orders-page">
      {/* Orders Hero Summary + Filter Toolbar */}
      <section className="orders-showcase-card">
        <div className="orders-showcase-hero">
          <div className="orders-hero-copy">
            <span className="orders-hero-badge">Live Order Tracker • Newest First</span>
            <h1>My Orders</h1>
            <p>
              Follow your food from kitchen preparation to doorstep delivery, inspect itemized receipts, or reorder favourites in one tap.
            </p>
          </div>

          <div className="orders-hero-stats">
            <div className="orders-stat-tile">
              <strong>{stats.total}</strong>
              <span>Total Orders</span>
            </div>
            <div className="orders-stat-tile">
              <strong>{stats.active}</strong>
              <span>In Progress</span>
            </div>
            <div className="orders-stat-tile">
              <strong>{stats.delivered}</strong>
              <span>Delivered</span>
            </div>
          </div>
        </div>

        <div className="orders-toolbar">
          <div className="orders-filter-tabs" role="tablist" aria-label="Filter orders">
            {['All', 'Active', 'Delivered'].map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={filterTab === tab}
                className={filterTab === tab ? 'active' : ''}
                onClick={() => setFilterTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="orders-refresh-btn"
            onClick={() => fetchOrders({ silent: true })}
            disabled={refreshing || loading}
          >
            {refreshing ? 'Refreshing...' : '↻ Refresh Status'}
          </button>
        </div>
      </section>

      {/* Orders Feed */}
      {loading ? (
        <div className="orders-state-card">
          <h3>Loading your orders...</h3>
          <p>Fetching your latest kitchen updates and order history.</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="orders-state-card">
          <h3>{filterTab === 'All' ? 'No orders placed yet' : `No ${filterTab.toLowerCase()} orders`}</h3>
          <p>
            {filterTab === 'All'
              ? 'Explore our 16 cuisines and place your first order in seconds.'
              : 'Switch tabs or browse our menu to place a fresh order.'}
          </p>
          <button type="button" className="orders-empty-btn" onClick={() => navigate('/menu')}>
            Browse Menu →
          </button>
        </div>
      ) : (
        <div className="orders-cards-list">
          {filteredOrders.map((order) => {
            const shortId = `#${String(order._id || '').slice(-6).toUpperCase()}`;
            const stepIdx = getStepIndex(order.status);
            const totalUnits = (order.items || []).reduce((sum, it) => sum + (Number(it.quantity) || 1), 0);
            const isExpanded = expandedId === order._id;
            const statusSlug = stepIdx === 2 ? 'delivered' : stepIdx === 1 ? 'out-for-delivery' : 'processing';
            const addr = order.address || {};

            return (
              <article key={order._id} className="order-card">
                {/* Card Top Meta Bar */}
                <div className="order-card-top">
                  <div className="order-card-meta">
                    <strong>Order {shortId}</strong>
                    <span className="order-card-date">{formatOrderDate(order.date)}</span>
                    <span className={`order-payment-pill ${order.payment ? 'paid' : 'pending'}`}>
                      {order.payment ? 'Paid via Stripe ✓' : 'Payment Pending'}
                    </span>
                  </div>

                  <div className="order-card-status-wrap">
                    {syncedAtMap[order._id] && (
                      <span className="order-synced-label">{syncedAtMap[order._id]}</span>
                    )}
                    <span className={`order-status-pill ${statusSlug}`}>
                      {order.status || 'Food Processing'}
                    </span>
                  </div>
                </div>

                {/* Card Main Body */}
                <div className="order-card-body">
                  <div className="order-summary-row">
                    <div className="order-summary-left">
                      <div className="order-parcel-badge" aria-hidden="true">
                        <OrdersIcon size={20} />
                      </div>
                      <div className="order-items-info">
                        <p className="order-items-text">
                          {(order.items || []).map((it) => `${it.name} × ${it.quantity}`).join(', ')}
                        </p>
                        <p className="order-items-sub">
                          {totalUnits} {totalUnits === 1 ? 'item' : 'items'}
                          {addr.street ? ` • Delivery to ${addr.street}${addr.city ? `, ${addr.city}` : ''}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="order-amount-box">
                      <span>Total Paid</span>
                      <strong>${Number(order.amount || 0).toFixed(2)}</strong>
                    </div>
                  </div>

                  {/* 3-Step Visual Progress Tracker */}
                  <div className="order-stepper" aria-label="Order progress">
                    {TRACK_STEPS.map((label, idx) => {
                      const reached = idx <= stepIdx;
                      const isCurrent = idx === stepIdx;
                      return (
                        <div key={label} className={`order-step ${reached ? 'reached' : ''} ${isCurrent ? 'current' : ''}`}>
                          <div className="order-step-bar" />
                          <div className="order-step-label-row">
                            <span className="order-step-dot">{reached ? '✓' : idx + 1}</span>
                            <span className="order-step-label">{label}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Expandable Itemized Receipt & Delivery Address */}
                  {isExpanded && (
                    <div className="order-receipt-grid">
                      <div className="order-receipt-panel">
                        <h4>Itemized Receipt</h4>
                        <div className="order-receipt-lines">
                          {(order.items || []).map((it, i) => (
                            <div key={`${it._id || it.name}-${i}`} className="order-receipt-line">
                              <span>
                                {it.name} × {it.quantity}
                              </span>
                              <strong>${(Number(it.price || 0) * (Number(it.quantity) || 1)).toFixed(2)}</strong>
                            </div>
                          ))}
                          <div className="order-receipt-line divider">
                            <span>Delivery Fee</span>
                            <strong>$2.00</strong>
                          </div>
                          <div className="order-receipt-line total">
                            <span>Total</span>
                            <strong>${Number(order.amount || 0).toFixed(2)}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="order-receipt-panel">
                        <h4>Delivery Address &amp; Contact</h4>
                        <p className="order-address-name">
                          {[addr.firstName, addr.lastName].filter(Boolean).join(' ') || 'Customer'}
                        </p>
                        <p className="order-address-line">
                          {[addr.street, addr.city, addr.state, addr.zipcode].filter(Boolean).join(', ') ||
                            'Address details unavailable'}
                        </p>
                        {addr.phone && <p className="order-address-line">Phone: {addr.phone}</p>}
                      </div>
                    </div>
                  )}

                  {/* Card Actions */}
                  <div className="order-actions-row">
                    <div className="order-actions-group">
                      <button
                        type="button"
                        className="order-btn-ghost"
                        onClick={() => setExpandedId(isExpanded ? null : order._id)}
                      >
                        {isExpanded ? 'Hide Receipt ▲' : 'View Receipt ▼'}
                      </button>
                      <button
                        type="button"
                        className="order-btn-ghost muted"
                        onClick={() => navigate('/contact')}
                      >
                        Need Help?
                      </button>
                    </div>

                    <div className="order-actions-group">
                      <button
                        type="button"
                        className="order-btn-outline"
                        onClick={() => handleReorder(order)}
                        disabled={reorderingId === order._id}
                      >
                        {reorderingId === order._id ? 'Adding...' : 'Reorder'}
                      </button>
                      <button
                        type="button"
                        className="order-btn-primary"
                        onClick={() => fetchOrders({ silent: true, trackOrderId: order._id })}
                        disabled={refreshing}
                      >
                        Track Order
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
