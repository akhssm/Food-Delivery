import React from 'react'
import './Sidebar.css'
import { NavLink } from 'react-router-dom'

const Sidebar = ({ pendingOrders = 0, openTickets = 0 }) => {
  const navItems = [
    { to: '/', label: 'Dashboard', end: true },
    { to: '/orders', label: 'Orders', badge: pendingOrders },
    { to: '/list', label: 'List Items' },
    { to: '/add', label: 'Add Items' },
    { to: '/tickets', label: 'Support Tickets', badge: openTickets }
  ];

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-top">
          <span className="admin-sidebar-heading">Kitchen Console</span>
          <nav className="admin-sidebar-nav">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `admin-nav-btn ${isActive ? 'active' : ''}`
                }
              >
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="admin-nav-badge">{item.badge}</span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="admin-sidebar-status-card">
          <div className="admin-status-head">
            <span className="admin-live-dot" />
            <strong>Kitchen Live</strong>
          </div>
          <p>Connected to MongoDB Atlas for real-time menu, orders &amp; support sync.</p>
        </div>
      </aside>

      {/* Mobile / Tablet Horizontal Tab Strip */}
      <nav className="admin-mobile-tabs" aria-label="Admin sections">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `admin-mobile-tab ${isActive ? 'active' : ''}`
            }
          >
            <span>{item.label}</span>
            {typeof item.badge === 'number' && item.badge > 0 && (
              <span className="admin-mobile-badge">{item.badge}</span>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  )
}

export default Sidebar
