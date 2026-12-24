import React, { useEffect, useMemo, useState } from 'react';
import './Orders.css';
import axios from 'axios';
import { toast } from 'react-toastify';

function formatOrderDate(dateValue) {
  if (!dateValue) return 'Recent';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return 'Recent';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

const Orders = ({ url, adminToken, onRefreshCounts, onUnauthorized }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [query, setQuery] = useState('');

  const fetchAllOrders = async () => {
    try {
      const response = await axios.get(`${url}/api/order/list`, {
        headers: { token: adminToken }
      });
      if (response.data?.success) {
        setOrders([...(response.data.data || [])].reverse());
      } else {
        toast.error(response.data?.message || 'Error loading orders');
      }
    } catch (err) {
      if ((err?.response?.status === 401 || err?.response?.status === 403) && onUnauthorized) {
        onUnauthorized();
        return;
      }
      toast.error('Network error loading orders');
    } finally {
      setLoading(false);
    }
  };

  const statusHandler = async (event, orderId) => {
    const nextStatus = event.target.value;
    try {
      const response = await axios.post(
        `${url}/api/order/status`,
        { orderId, status: nextStatus },
        { headers: { token: adminToken } }
      );
      if (response.data?.success) {
        toast.success(`Order updated to "${nextStatus}"`);
        await fetchAllOrders();
        if (onRefreshCounts) onRefreshCounts();
      } else {
        toast.error(response.data?.message || 'Could not update status');
      }
    } catch (err) {
      if ((err?.response?.status === 401 || err?.response?.status === 403) && onUnauthorized) {
        onUnauthorized();
        return;
      }
      toast.error('Network error updating status');
    }
  };

  useEffect(() => {
    if (url) fetchAllOrders();
  }, [url]);

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'All' && order.status !== statusFilter) return false;
      if (!q) return true;
      const addr = order.address || {};
      const fullName = `${addr.firstName || ''} ${addr.lastName || ''}`.toLowerCase();
      const shortId = String(order._id || '').slice(-6).toLowerCase();
      const itemMatch = (order.items || []).some((it) => (it.name || '').toLowerCase().includes(q));
      return (
        shortId.includes(q) ||
        String(order._id || '').toLowerCase().includes(q) ||
        fullName.includes(q) ||
        itemMatch
      );
    });
  }, [orders, statusFilter, query]);

  return (
    <div className="admin-orders-page">
      <div className="admin-page-head">
        <div>
          <h1>Orders Management</h1>
          <p>Sorted newest-first • Includes Stripe payment status &amp; customer delivery notes</p>
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search order ID, customer, or dish..."
          className="admin-search-input"
        />
      </div>

      <div className="admin-filter-pills">
        {['All', 'Food Processing', 'Out for delivery', 'Delivered'].map((tab) => (
          <button
            key={tab}
            type="button"
            className={statusFilter === tab ? 'active' : ''}
            onClick={() => setStatusFilter(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="admin-empty-box">Loading orders...</div>
      ) : filteredOrders.length === 0 ? (
        <div className="admin-empty-box">No orders match this filter.</div>
      ) : (
        <div className="admin-orders-list">
          {filteredOrders.map((order) => {
            const addr = order.address || {};
            const shortId = `#${String(order._id || '').slice(-6).toUpperCase()}`;
            const fullName = [addr.firstName, addr.lastName].filter(Boolean).join(' ') || 'Customer';

            return (
              <article key={order._id} className="admin-order-card">
                <div className="admin-order-top">
                  <div className="admin-order-tags">
                    <strong>{shortId}</strong>
                    <span className="admin-order-date">{formatOrderDate(order.date)}</span>
                    <span className={`admin-pay-pill ${order.payment ? 'paid' : 'pending'}`}>
                      {order.payment ? 'Paid via Stripe ✓' : 'Payment Pending'}
                    </span>
                    {addr.promoCode && (
                      <span className="admin-promo-pill">Promo: {addr.promoCode}</span>
                    )}
                  </div>
                  <strong className="admin-order-total">${Number(order.amount || 0).toFixed(2)}</strong>
                </div>

                <div className="admin-order-body">
                  <div className="admin-order-details">
                    <p className="admin-order-items">
                      {(order.items || []).map((item) => `${item.name} × ${item.quantity}`).join(', ')}
                    </p>
                    <p className="admin-order-customer">
                      {fullName} {addr.phone ? `• ${addr.phone}` : ''}
                    </p>
                    <p className="admin-order-address">
                      {[addr.street, addr.city, addr.state, addr.country, addr.zipcode]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                    {(addr.cookingNote || addr.noCutlery) && (
                      <p className="admin-order-note">
                        {addr.cookingNote ? `Note: "${addr.cookingNote}"` : ''}{' '}
                        {addr.noCutlery ? '• Skip plastic cutlery' : ''}
                      </p>
                    )}
                  </div>

                  <select
                    onChange={(event) => statusHandler(event, order._id)}
                    value={order.status || 'Food Processing'}
                    className="admin-order-select"
                    aria-label={`Order ${shortId} status`}
                  >
                    <option value="Food Processing">Food Processing</option>
                    <option value="Out for delivery">Out for delivery</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Orders;
