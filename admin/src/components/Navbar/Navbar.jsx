import React, { useEffect, useRef, useState } from 'react';
import './Navbar.css';
import { assets } from '../../assets/assets';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = ({ adminProfile, onLogout }) => {
  const storefrontUrl = import.meta.env.VITE_FRONTEND_URL || 'http://localhost:5173';
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const shortName = (adminProfile?.name || 'Admin').trim().split(/\s+/)[0];
  const initial = shortName.charAt(0).toUpperCase();

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="admin-navbar-wrapper">
      <div className="admin-navbar">
        <Link to="/" className="admin-navbar-brand">
          <img className="admin-logo" src={assets.logo} alt="Tomato" />
          <span className="admin-role-pill">Admin Panel</span>
        </Link>

        <div className="admin-navbar-right">
          <a
            href={storefrontUrl}
            target="_blank"
            rel="noreferrer"
            className="admin-storefront-link"
          >
            View Storefront ↗
          </a>

          <div className="admin-profile-menu" ref={dropdownRef}>
            <button
              type="button"
              className="admin-profile-pill"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            >
              <span className="admin-profile-avatar">
                {adminProfile?.profileImage ? (
                  <img
                    src={adminProfile.profileImage}
                    alt={shortName}
                    className="admin-profile-avatar-img"
                  />
                ) : (
                  initial
                )}
              </span>
              <span className="admin-profile-label">{shortName}</span>
            </button>

            {menuOpen && (
              <ul className="admin-profile-dropdown" role="menu">
                <li
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/profile');
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="dropdown-icon" aria-hidden="true">
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <span>Profile</span>
                </li>
                <hr />
                <li
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    if (onLogout) onLogout();
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="dropdown-icon" aria-hidden="true">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" x2="9" y1="12" y2="12" />
                  </svg>
                  <span>Logout</span>
                </li>
              </ul>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
