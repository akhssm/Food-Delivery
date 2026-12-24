import React, { useEffect, useMemo, useState } from 'react';
import './Tickets.css';
import axios from 'axios';
import { toast } from 'react-toastify';

function formatTicketTime(dateVal) {
  if (!dateVal) return 'Recent';
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return 'Recent';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

const Tickets = ({ url, adminToken, onRefreshCounts, onUnauthorized }) => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchTickets = async () => {
    try {
      const res = await axios.get(`${url}/api/contact/list`, {
        headers: { token: adminToken }
      });
      if (res.data?.success) {
        setTickets(res.data.data || []);
      } else {
        toast.error(res.data?.message || 'Error loading support tickets');
      }
    } catch (err) {
      if ((err?.response?.status === 401 || err?.response?.status === 403) && onUnauthorized) {
        onUnauthorized();
        return;
      }
      toast.error('Network error loading support tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [url]);

  const handleStatusChange = async (ticketId, nextStatus) => {
    try {
      const res = await axios.post(
        `${url}/api/contact/status`,
        { id: ticketId, status: nextStatus },
        { headers: { token: adminToken } }
      );
      if (res.data?.success) {
        toast.success(`Ticket marked as "${nextStatus}"`);
        await fetchTickets();
        if (onRefreshCounts) onRefreshCounts();
      } else {
        toast.error(res.data?.message || 'Could not update ticket status');
      }
    } catch (err) {
      if ((err?.response?.status === 401 || err?.response?.status === 403) && onUnauthorized) {
        onUnauthorized();
        return;
      }
      toast.error('Network error updating ticket');
    }
  };

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return tickets;
    return tickets.filter((t) => (t.status || 'Open') === statusFilter);
  }, [tickets, statusFilter]);

  return (
    <div className="admin-tickets-page">
      <div className="admin-page-head">
        <div>
          <h1>Customer Support Tickets</h1>
          <p>Synced live with Customer /contact requests • Status updates reflect in customer&apos;s My Support Tickets</p>
        </div>
      </div>

      <div className="admin-filter-pills">
        {['All', 'Open', 'In Progress', 'Resolved'].map((tab) => (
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
        <div className="admin-empty-box">Loading support tickets...</div>
      ) : filtered.length === 0 ? (
        <div className="admin-empty-box">No support tickets in this category yet.</div>
      ) : (
        <div className="admin-tickets-list">
          {filtered.map((t) => {
            const detailVals = Object.values(t.details || {}).filter(Boolean);
            return (
              <article key={t._id} className="admin-ticket-card">
                <div className="admin-ticket-info">
                  <div className="admin-ticket-top">
                    <strong>#{t.ticketId}</strong>
                    <span className="admin-ticket-topic">{t.topic}</span>
                    {t.orderId && <span className="admin-ticket-order">{t.orderId}</span>}
                    <span className="admin-ticket-time">{formatTicketTime(t.createdAt)}</span>
                  </div>

                  <p className="admin-ticket-customer">
                    {t.name} <span>({t.email})</span>
                  </p>

                  {detailVals.length > 0 && (
                    <div className="admin-ticket-details">
                      {detailVals.map((val, i) => (
                        <span key={i}>{val}</span>
                      ))}
                    </div>
                  )}

                  <p className="admin-ticket-msg">{t.message}</p>
                </div>

                <select
                  value={t.status || 'Open'}
                  onChange={(e) => handleStatusChange(t._id, e.target.value)}
                  className="admin-ticket-select"
                  aria-label={`Ticket ${t.ticketId} status`}
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Tickets;
