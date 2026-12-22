import React, { useContext, useEffect, useState } from 'react';
import './Profile.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { StoreContext } from '../../context/storeContext';
import { UserIcon } from '../../components/Icons/Icons';

const Profile = () => {
  const { url, token, user, setUser, setToken, setCartItems } = useContext(StoreContext);
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user?.name) {
      setName(user.name);
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      const res = await axios.put(
        `${url}/api/user/profile`,
        { name },
        { headers: { token } }
      );
      if (res.data.success) {
        setUser(res.data.user);
        setStatus({ type: 'success', text: 'Profile updated successfully.' });
      } else {
        setStatus({ type: 'error', text: res.data.message || 'Could not update profile.' });
      }
    } catch {
      setStatus({ type: 'error', text: 'Network error while updating profile.' });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
    setCartItems({});
    navigate('/login');
  };

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar-badge">
            <UserIcon size={26} />
          </div>
          <div>
            <h2>{user?.name || 'Customer Account'}</h2>
            <p>{user?.email || 'Loading account details...'}</p>
          </div>
        </div>

        {status.text && (
          <div className={`profile-alert profile-alert-${status.type}`}>
            {status.text}
          </div>
        )}

        <form onSubmit={handleSave} className="profile-form">
          <div className="profile-field">
            <label htmlFor="profile-name">Full Name</label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
            />
          </div>

          <div className="profile-field">
            <label htmlFor="profile-email">Email Address</label>
            <input
              id="profile-email"
              type="email"
              value={user?.email || ''}
              disabled
            />
          </div>

          <div className="profile-actions">
            <button type="submit" disabled={saving} className="profile-save-btn">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" onClick={() => navigate('/myorders')} className="profile-secondary-btn">
              View My Orders
            </button>
            <button type="button" onClick={handleLogout} className="profile-logout-btn">
              Logout
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
