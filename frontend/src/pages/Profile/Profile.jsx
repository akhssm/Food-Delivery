import React, { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import './Profile.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { StoreContext } from '../../context/storeContext';

const DIETARY_OPTIONS = ['All', 'Pure Veg', 'Non-Veg'];

function deriveShortName(userObj) {
  if (!userObj) return 'Customer';
  if (userObj.displayName && userObj.displayName.trim()) {
    return userObj.displayName.trim().split(/\s+/)[0];
  }
  const raw = (userObj.name || '').trim();
  if (!raw) return 'Customer';
  const words = raw.split(/\s+/);
  if (words.length === 1) return words[0];
  const emailLocal = (userObj.email || '').split('@')[0].toLowerCase();
  const candidates = words.length >= 3 ? [...words.slice(1), words[0]] : words;
  const emailMatch = candidates.find((w) => w.length >= 3 && emailLocal.includes(w.toLowerCase()));
  if (emailMatch) return emailMatch;
  return words.length >= 3 ? words[1] : words[0];
}

function buildFormFromUser(userObj) {
  const addr = userObj?.address || {};
  return {
    name: userObj?.name || '',
    displayName: userObj?.displayName || '',
    email: userObj?.email || '',
    phone: userObj?.phone || '',
    dietaryPreference: userObj?.dietaryPreference || 'All',
    street: addr.street || '',
    city: addr.city || '',
    state: addr.state || '',
    zipcode: addr.zipcode || '',
    country: addr.country || '',
    deliveryNote: userObj?.deliveryNote || ''
  };
}

const Profile = () => {
  const { url, token, user, setUser, setToken, setCartItems } = useContext(StoreContext);
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => buildFormFromUser(user));
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [removeImage, setRemoveImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [orders, setOrders] = useState([]);
  const toastTimerRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!status.text) return undefined;
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setStatus({ type: '', text: '' });
    }, 3000);
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [status]);

  useLayoutEffect(() => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    if (user && !editing) {
      setForm(buildFormFromUser(user));
    }
  }, [user, editing]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    async function loadOrdersSummary() {
      try {
        const res = await axios.post(`${url}/api/order/userorders`, {}, { headers: { token } });
        if (active && res.data?.success) {
          setOrders([...(res.data.data || [])].reverse());
        }
      } catch {
        // Non-blocking order summary
      }
    }
    loadOrdersSummary();
    return () => {
      active = false;
    };
  }, [token, url]);

  const orderStats = useMemo(() => {
    const totalOrders = orders.length;
    const totalSpent = orders.reduce((sum, o) => sum + Number(o.amount || 0), 0);
    const latest = orders[0] || null;
    return { totalOrders, totalSpent, latest };
  }, [orders]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleStartEdit = () => {
    setForm(buildFormFromUser(user));
    setImageFile(null);
    setImagePreview('');
    setRemoveImage(false);
    setStatus({ type: '', text: '' });
    setEditing(true);
  };

  const handleCancelEdit = () => {
    setForm(buildFormFromUser(user));
    setImageFile(null);
    setImagePreview('');
    setRemoveImage(false);
    setStatus({ type: '', text: '' });
    setEditing(false);
  };

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setRemoveImage(false);
  };

  const handleRemovePhoto = () => {
    setImageFile(null);
    setImagePreview('');
    setRemoveImage(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      setStatus({ type: 'error', text: 'Full Name and Email Address are required.' });
      return;
    }

    setSaving(true);
    setStatus({ type: '', text: '' });

    try {
      const formData = new FormData();
      formData.append('name', form.name.trim());
      formData.append('displayName', form.displayName.trim());
      formData.append('email', form.email.trim());
      formData.append('phone', form.phone.trim());
      formData.append('dietaryPreference', form.dietaryPreference);
      formData.append('deliveryNote', form.deliveryNote.trim());
      formData.append(
        'address',
        JSON.stringify({
          street: form.street.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          zipcode: form.zipcode.trim(),
          country: form.country.trim()
        })
      );
      if (imageFile) {
        formData.append('profileImage', imageFile);
      } else if (removeImage) {
        formData.append('removeProfileImage', 'true');
      }

      const res = await axios.put(`${url}/api/user/profile`, formData, { headers: { token } });
      if (res.data?.success) {
        setUser(res.data.user);
        setForm(buildFormFromUser(res.data.user));
        setImageFile(null);
        setImagePreview('');
        setRemoveImage(false);
        setEditing(false);
        setStatus({ type: 'success', text: 'All profile details saved successfully.' });
      } else {
        setStatus({ type: 'error', text: res.data?.message || 'Could not update profile.' });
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

  const activeData = editing ? form : buildFormFromUser(user);
  const shortName = deriveShortName(editing ? form : user);
  const avatarInitial = (shortName || 'C').charAt(0).toUpperCase();
  const displayedAvatarUrl = imagePreview
    ? imagePreview
    : !removeImage && user?.profileImage
      ? `${url}/images/${user.profileImage}`
      : '';
  const fullAddress = [
    activeData.street,
    activeData.city,
    activeData.state,
    activeData.zipcode,
    activeData.country
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="profile-page">
      {/* Customer Showcase Hero */}
      <section className="profile-showcase-hero">
        <div className="profile-hero-lead">
          <div className="profile-hero-avatar">
            {displayedAvatarUrl ? (
              <img src={displayedAvatarUrl} alt={shortName} className="profile-hero-avatar-img" />
            ) : (
              avatarInitial
            )}
          </div>
          <div className="profile-hero-identity">
            <div className="profile-hero-badges">
              <span className="profile-hero-pill">
                {user?.authProvider === 'google' ? 'Google Account' : 'Verified Customer'}
              </span>
              <span className="profile-hero-name-tag">Name: {shortName}</span>
            </div>
            <h1>{activeData.name || 'Customer Account'}</h1>
            <p>
              {activeData.email || 'Loading email...'}
              {activeData.phone ? ` • ${activeData.phone}` : ''}
            </p>
          </div>
        </div>

        <div className="profile-hero-stats">
          <div className="profile-stat-tile">
            <strong>{orderStats.totalOrders}</strong>
            <span>Orders Placed</span>
          </div>
          <div className="profile-stat-tile">
            <strong>${orderStats.totalSpent}</strong>
            <span>Total Spent</span>
          </div>
          <div className="profile-stat-tile">
            <strong>{activeData.dietaryPreference || 'All'}</strong>
            <span>Food Preference</span>
          </div>
          <div className="profile-stat-tile">
            <strong>{activeData.city || 'Not set'}</strong>
            <span>Delivery City</span>
          </div>
        </div>
      </section>

      {status.text && (
        <div
          role="status"
          aria-live="polite"
          className={`profile-toast profile-toast-${status.type}`}
        >
          <span className="profile-toast-icon">{status.type === 'success' ? '✓' : '!'}</span>
          <span className="profile-toast-text">{status.text}</span>
          <button
            type="button"
            className="profile-toast-close"
            onClick={() => setStatus({ type: '', text: '' })}
            aria-label="Close notification"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Two-Column Content */}
      <div className="profile-main-grid">
        {/* Left: Editable Customer Details */}
        <form onSubmit={handleSave} className="profile-details-card">
          <div className="profile-card-header">
            <div>
              <h2>Customer Details</h2>
              <p>
                {editing
                  ? 'Update any field below and click Save Changes.'
                  : 'Your personal details, food preference, and default checkout address.'}
              </p>
            </div>

            {!editing ? (
              <button type="button" className="profile-edit-btn" onClick={handleStartEdit}>
                ✎ Edit All Details
              </button>
            ) : (
              <div className="profile-edit-actions">
                <button type="button" className="profile-cancel-btn" onClick={handleCancelEdit}>
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="profile-save-btn">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}
          </div>

          {/* Section 1: Personal & Contact */}
          <div className="profile-section-block">
            <h3>Personal &amp; Contact Information</h3>

            {editing && (
              <div className="profile-photo-editor">
                <div className="profile-photo-preview">
                  {displayedAvatarUrl ? (
                    <img src={displayedAvatarUrl} alt={shortName} />
                  ) : (
                    <span>{avatarInitial}</span>
                  )}
                </div>
                <div className="profile-photo-controls">
                  <strong>Profile Photo</strong>
                  <span>Upload a JPG or PNG image to personalize your Tomato account.</span>
                  <div className="profile-photo-btns">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImagePick}
                      hidden
                    />
                    <button
                      type="button"
                      className="profile-photo-upload-btn"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {displayedAvatarUrl ? 'Change Photo' : 'Add Photo'}
                    </button>
                    {displayedAvatarUrl && (
                      <button
                        type="button"
                        className="profile-photo-remove-btn"
                        onClick={handleRemovePhoto}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="profile-two-col">
              <div className="profile-field">
                <label htmlFor="profile-name">Full Name</label>
                {editing ? (
                  <input
                    id="profile-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="e.g. Manda Akshay Kumar Reddy"
                    required
                  />
                ) : (
                  <div className="profile-readonly-value">{activeData.name || '—'}</div>
                )}
              </div>

              <div className="profile-field">
                <label htmlFor="profile-display-name">Display Name (Short)</label>
                {editing ? (
                  <input
                    id="profile-display-name"
                    type="text"
                    value={form.displayName}
                    onChange={(e) => updateField('displayName', e.target.value)}
                    placeholder="e.g. Akshay"
                  />
                ) : (
                  <div className="profile-readonly-value">{activeData.displayName || shortName}</div>
                )}
              </div>

              <div className="profile-field">
                <label htmlFor="profile-email">Email Address</label>
                {editing ? (
                  <input
                    id="profile-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="e.g. akshay@example.com"
                    required
                  />
                ) : (
                  <div className="profile-readonly-value">{activeData.email || '—'}</div>
                )}
              </div>

              <div className="profile-field">
                <label htmlFor="profile-phone">Phone Number</label>
                {editing ? (
                  <input
                    id="profile-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                  />
                ) : (
                  <div className="profile-readonly-value">{activeData.phone || 'Not provided'}</div>
                )}
              </div>
            </div>

            <div className="profile-field">
              <label>Preferred Dietary Mode</label>
              <div className="profile-diet-pills">
                {DIETARY_OPTIONS.map((opt) => {
                  const isActive = activeData.dietaryPreference === opt;
                  return editing ? (
                    <button
                      key={opt}
                      type="button"
                      className={`profile-diet-pill ${isActive ? 'active' : ''}`}
                      onClick={() => updateField('dietaryPreference', opt)}
                    >
                      {opt}
                    </button>
                  ) : (
                    <span
                      key={opt}
                      className={`profile-diet-pill readonly ${isActive ? 'active' : 'muted'}`}
                    >
                      {opt}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section 2: Default Delivery Address */}
          <div className="profile-section-block bordered">
            <div className="profile-section-row">
              <h3>Default Delivery Address</h3>
              <span>Auto-fills at Checkout</span>
            </div>

            {!editing ? (
              <div className="profile-address-summary">
                <strong>{activeData.name || 'Customer'}</strong>
                <p>
                  {fullAddress || 'No saved address yet. Click Edit All Details to add your address.'}
                </p>
                {activeData.deliveryNote && (
                  <span className="profile-note-highlight">Rider Note: {activeData.deliveryNote}</span>
                )}
              </div>
            ) : (
              <div className="profile-address-form">
                <div className="profile-field">
                  <label htmlFor="profile-street">Street / House / Apartment</label>
                  <input
                    id="profile-street"
                    type="text"
                    value={form.street}
                    onChange={(e) => updateField('street', e.target.value)}
                    placeholder="e.g. Plot 42, Jubilee Hills Rd"
                  />
                </div>

                <div className="profile-two-col">
                  <div className="profile-field">
                    <label htmlFor="profile-city">City</label>
                    <input
                      id="profile-city"
                      type="text"
                      value={form.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      placeholder="e.g. Hyderabad"
                    />
                  </div>
                  <div className="profile-field">
                    <label htmlFor="profile-state">State</label>
                    <input
                      id="profile-state"
                      type="text"
                      value={form.state}
                      onChange={(e) => updateField('state', e.target.value)}
                      placeholder="e.g. Telangana"
                    />
                  </div>
                  <div className="profile-field">
                    <label htmlFor="profile-zipcode">Zip Code</label>
                    <input
                      id="profile-zipcode"
                      type="text"
                      value={form.zipcode}
                      onChange={(e) => updateField('zipcode', e.target.value)}
                      placeholder="e.g. 500033"
                    />
                  </div>
                  <div className="profile-field">
                    <label htmlFor="profile-country">Country</label>
                    <input
                      id="profile-country"
                      type="text"
                      value={form.country}
                      onChange={(e) => updateField('country', e.target.value)}
                      placeholder="e.g. India"
                    />
                  </div>
                </div>

                <div className="profile-field">
                  <label htmlFor="profile-delivery-note">Default Delivery Note</label>
                  <input
                    id="profile-delivery-note"
                    type="text"
                    value={form.deliveryNote}
                    onChange={(e) => updateField('deliveryNote', e.target.value)}
                    placeholder="e.g. Call on arrival at Main Gate #2"
                  />
                </div>
              </div>
            )}
          </div>
        </form>

        {/* Right: Latest Order & Account Shortcuts */}
        <aside className="profile-side-col">
          <section className="profile-side-card">
            <div className="profile-side-head">
              <h2>Latest Order</h2>
              <button type="button" onClick={() => navigate('/myorders')}>
                All Orders →
              </button>
            </div>

            {orderStats.latest ? (
              <div className="profile-latest-order">
                <span className="profile-order-status">{orderStats.latest.status || 'Food Processing'}</span>
                <strong>
                  #{String(orderStats.latest._id).slice(-6).toUpperCase()} •{' '}
                  {(orderStats.latest.items || []).slice(0, 2).map((i) => i.name).join(', ')} (${orderStats.latest.amount})
                </strong>
                <p>
                  {(orderStats.latest.items || []).length}{' '}
                  {(orderStats.latest.items || []).length === 1 ? 'dish' : 'dishes'} •{' '}
                  {orderStats.latest.payment ? 'Paid via Stripe' : 'Payment Pending'}
                </p>
              </div>
            ) : (
              <div className="profile-latest-order empty">
                <p>No orders placed yet. Explore our 16 cuisines to order your first meal.</p>
                <button type="button" onClick={() => navigate('/menu')} className="profile-browse-btn">
                  Explore Menu →
                </button>
              </div>
            )}
          </section>

          <section className="profile-side-card">
            <h2>Account Shortcuts</h2>
            <div className="profile-shortcuts-list">
              <button type="button" onClick={() => navigate('/myorders')} className="profile-shortcut-item">
                <span>My Orders &amp; Live Tracking</span>
                <span className="arrow">→</span>
              </button>
              <button type="button" onClick={() => navigate('/cart')} className="profile-shortcut-item">
                <span>Your Food Basket</span>
                <span className="arrow">→</span>
              </button>
              <button type="button" onClick={() => navigate('/contact')} className="profile-shortcut-item">
                <span>Help &amp; Support Tickets</span>
                <span className="arrow">→</span>
              </button>
              <button type="button" onClick={handleLogout} className="profile-shortcut-item danger">
                <span>Sign Out of Account</span>
                <span>→</span>
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default Profile;
